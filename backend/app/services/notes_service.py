from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.academique import Affectation, Inscription, UniteEnseignement
from app.models.notes import Note, NoteHistorique
from app.models.personnes import Enseignant, Etudiant
from app.models.user import Role, User
from app.services.common import get_or_404
from app.services.errors import ConflictError, ForbiddenError
from app.services.notifications_service import notifier_etudiant
STATUT_BROUILLON = "brouillon"
STATUT_PUBLIEE = "publiee"
STATUT_VERROUILLEE = "verrouillee"

def _to_decimal(valeur: float) -> Decimal:
    return Decimal(str(valeur))


def _commit(db: Session, obj):
    db.commit()
    db.refresh(obj)
    return obj


def _enseignant_affecte(db: Session, user: User, ue_id: int, annee_id: int) -> bool:
    """RG-06 : l'enseignant connecté est affecté à l'UE pour l'année."""
    affectation = db.scalar(
        select(Affectation)
        .join(Enseignant, Enseignant.id == Affectation.enseignant_id)
        .where(
            Enseignant.utilisateur_id == user.id,
            Affectation.ue_id == ue_id,
            Affectation.annee_id == annee_id,
        )
    )
    return affectation is not None


def create_note(db: Session, user: User, inscription_id: int, ue_id: int, valeur: float) -> Note:
    inscription = get_or_404(db, Inscription, inscription_id, "Inscription")
    ue = get_or_404(db, UniteEnseignement, ue_id, "Unité d'enseignement")

    if ue.niveau_id != inscription.niveau_id:
        raise ConflictError("Cette UE n'appartient pas au niveau de l'inscription")
    if user.role == Role.ENSEIGNANT.value and not _enseignant_affecte(db, user, ue_id, inscription.annee_id):
        raise ForbiddenError("Enseignant non affecté à cette UE pour cette année (RG-06)")

    note = Note(inscription_id=inscription_id, ue_id=ue_id, valeur=_to_decimal(valeur),
                statut=STATUT_BROUILLON, saisi_par_id=user.id)
    db.add(note)
    try:
        return _commit(db, note)
    except Exception:
        db.rollback()
        raise ConflictError("Une note existe déjà pour cet étudiant dans cette UE")


def update_note(db: Session, user: User, note_id: int, valeur: float) -> Note:
    note = get_or_404(db, Note, note_id, "Note")
    inscription = get_or_404(db, Inscription, note.inscription_id, "Inscription")
    nouvelle = _to_decimal(valeur)

    # RG-08 : une note verrouillée ne se modifie plus, quel que soit le rôle
    if note.statut == STATUT_VERROUILLEE:
        raise ForbiddenError("Note verrouillée : elle doit être déverrouillée avant toute modification (RG-08)")

    if user.role == Role.ENSEIGNANT.value:
        if not _enseignant_affecte(db, user, note.ue_id, inscription.annee_id):
            raise ForbiddenError("Enseignant non affecté à cette UE pour cette année (RG-06)")
        if note.statut == STATUT_PUBLIEE:
            raise ForbiddenError("Une note publiée ne peut être modifiée que par la scolarité (RG-08)")

    # RG-08 : toute modification d'une note publiée est tracée
    if note.statut == STATUT_PUBLIEE and note.valeur != nouvelle:
        db.add(NoteHistorique(note_id=note.id, ancienne_valeur=note.valeur,
                              nouvelle_valeur=nouvelle, auteur_id=user.id))

    note.valeur = nouvelle
    return _commit(db, note)

def publier_note(db: Session, note_id: int) -> Note:
    note = get_or_404(db, Note, note_id, "Note")
    if note.statut == STATUT_PUBLIEE:
        raise ConflictError("Cette note est déjà publiée")
    note.statut = STATUT_PUBLIEE

    inscription = get_or_404(db, Inscription, note.inscription_id, "Inscription")
    ue = db.get(UniteEnseignement, note.ue_id)
    libelle_ue = ue.code if ue else "inconnue"
    notifier_etudiant(db, inscription.etudiant_id, "Nouvelle note publiée",
                      f"Une note a été publiée pour l'UE {libelle_ue}.", categorie="notes")
    return _commit(db, note)

def list_notes(db: Session) -> list[Note]:
    return list(db.scalars(select(Note).order_by(Note.id)).all())


def list_mes_notes(db: Session, user: User) -> list[Note]:
    """FON-12 : un étudiant ne voit que ses notes publiées (RG-11)."""
    etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
    if etudiant is None:
        return []
    stmt = (
        select(Note)
        .join(Inscription, Inscription.id == Note.inscription_id)
        .where(Inscription.etudiant_id == etudiant.id, Note.statut == STATUT_PUBLIEE)
        .order_by(Note.id)
    )
    return list(db.scalars(stmt).all())
def list_notes_enseignant(db: Session, user: User, annee_id: int | None = None) -> list[Note]:
    """Notes des UE auxquelles l'enseignant connecté est affecté, pour l'année de l'affectation."""
    enseignant = db.scalar(select(Enseignant).where(Enseignant.utilisateur_id == user.id))
    if enseignant is None:
        return []
    stmt = (
        select(Note)
        .join(Inscription, Inscription.id == Note.inscription_id)
        .join(
            Affectation,
            (Affectation.ue_id == Note.ue_id) & (Affectation.annee_id == Inscription.annee_id),
        )
        .where(Affectation.enseignant_id == enseignant.id)
        .order_by(Note.id)
    )
    if annee_id is not None:
        stmt = stmt.where(Inscription.annee_id == annee_id)
    return list(db.scalars(stmt).all())
def verrouiller_note(db: Session, note_id: int) -> Note:
    note = get_or_404(db, Note, note_id, "Note")
    if note.statut != STATUT_PUBLIEE:
        raise ConflictError("Seule une note publiée peut être verrouillée")
    note.statut = STATUT_VERROUILLEE
    return _commit(db, note)


def deverrouiller_note(db: Session, user: User, note_id: int) -> Note:
    note = get_or_404(db, Note, note_id, "Note")
    if note.statut != STATUT_VERROUILLEE:
        raise ConflictError("Cette note n'est pas verrouillée")
    note.statut = STATUT_PUBLIEE
    # Trace du déverrouillage : la valeur ne change pas, mais l'action reste visible (RG-08)
    db.add(NoteHistorique(note_id=note.id, ancienne_valeur=note.valeur,
                          nouvelle_valeur=note.valeur, auteur_id=user.id))
    return _commit(db, note)