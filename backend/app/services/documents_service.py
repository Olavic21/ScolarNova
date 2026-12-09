from datetime import date

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.documents.pdf import rendre_certificat, rendre_releve
from app.models.academique import AnneeAcademique, Inscription, UniteEnseignement
from app.models.documents import DocumentEmis
from app.models.notes import Note
from app.models.personnes import Etudiant
from app.models.referentiel import Cursus, Cycle, Niveau, Specialite
from app.models.user import Role, User
from app.services.common import get_or_404
from app.services.errors import ConflictError, ForbiddenError, NotFoundError
from app.services.notes_service import STATUT_PUBLIEE
from app.services.notifications_service import notifier_etudiant

TYPE_CERTIFICAT = "certificat_scolarite"
TYPE_RELEVE = "releve_notes"
CODE_TYPE = {TYPE_CERTIFICAT: "SCO", TYPE_RELEVE: "REL"}
CODE_ETABLISSEMENT = "SCN"  # provisoire, à remplacer par le code officiel
SEUIL_VALIDATION = 10  # H-01 : hypothèse à confirmer
ROLES_EMISSION = {Role.ADMINISTRATEUR.value, Role.SCOLARITE.value}


def _prochain_numero(db: Session, type_doc: str, today: date) -> str:
    """Compteur par type de document et par année civile : AA/NNNN/CODE/TYPE."""
    debut, fin = date(today.year, 1, 1), date(today.year + 1, 1, 1)
    deja = db.scalar(
        select(func.count(DocumentEmis.id)).where(
            DocumentEmis.type == type_doc,
            DocumentEmis.date_emission >= debut,
            DocumentEmis.date_emission < fin,
        )
    ) or 0
    return f"{today.year % 100:02d}/{deja + 1:04d}/{CODE_ETABLISSEMENT}/{CODE_TYPE[type_doc]}"


def _inscription(db: Session, etudiant_id: int, annee_id: int) -> Inscription:
    get_or_404(db, Etudiant, etudiant_id, "Étudiant")
    get_or_404(db, AnneeAcademique, annee_id, "Année académique")
    inscription = db.scalar(
        select(Inscription).where(Inscription.etudiant_id == etudiant_id, Inscription.annee_id == annee_id)
    )
    if inscription is None:
        raise NotFoundError("Aucune inscription pour cet étudiant et cette année")
    return inscription


def _identite(db: Session, inscription: Inscription) -> dict:
    etudiant = get_or_404(db, Etudiant, inscription.etudiant_id, "Étudiant")
    annee = get_or_404(db, AnneeAcademique, inscription.annee_id, "Année académique")
    niveau = get_or_404(db, Niveau, inscription.niveau_id, "Niveau")
    cursus = get_or_404(db, Cursus, niveau.cursus_id, "Cursus")
    cycle = get_or_404(db, Cycle, cursus.cycle_id, "Cycle")
    specialite = (
        get_or_404(db, Specialite, etudiant.specialite_id, "Spécialité")
        if etudiant.specialite_id else None
    )
    return {
        "etudiant": {
            "nom": etudiant.nom,
            "prenom": etudiant.prenom,
            "matricule": etudiant.matricule,
            # Dates stockées au format ISO dans le JSON figé
            "date_naissance": etudiant.date_naissance.isoformat() if etudiant.date_naissance else None,
            "lieu_naissance": etudiant.lieu_naissance,
            "nom_pere": etudiant.nom_pere,
            "nom_mere": etudiant.nom_mere,
        },
        "annee": annee.code,
        "niveau": niveau.libelle,
        "cursus": cursus.libelle,
        "cycle": cycle.libelle,
        "specialite": specialite.libelle if specialite else None,
        "promotion": etudiant.promotion,
    }


def donnees_certificat(db: Session, etudiant_id: int, annee_id: int) -> dict:
    return _identite(db, _inscription(db, etudiant_id, annee_id))


def donnees_releve(db: Session, etudiant_id: int, annee_id: int) -> dict:
    inscription = _inscription(db, etudiant_id, annee_id)
    donnees = _identite(db, inscription)

    ues = list(db.scalars(
        select(UniteEnseignement)
        .where(UniteEnseignement.niveau_id == inscription.niveau_id, UniteEnseignement.actif.is_(True))
        .order_by(UniteEnseignement.code)
    ).all())
    publiees = {
        note.ue_id: float(note.valeur)
        for note in db.scalars(
            select(Note).where(Note.inscription_id == inscription.id, Note.statut == STATUT_PUBLIEE)
        ).all()
    }

    lignes = []
    for ue in ues:
        if ue.id not in publiees:
            raise ConflictError(f"Relevé impossible : la note de l'UE {ue.code} n'est pas publiée")
        note = publiees[ue.id]
        lignes.append({
            "code": ue.code,
            "libelle": ue.libelle,
            "credits": ue.credits or 0,
            "note": note,
            "valide": note >= SEUIL_VALIDATION,
        })

    total = sum(ligne["credits"] for ligne in lignes)
    valides = sum(ligne["credits"] for ligne in lignes if ligne["valide"])
    moyenne = round(sum(ligne["note"] * ligne["credits"] for ligne in lignes) / total, 2) if total else None

    donnees.update(ues=lignes, credits_total=total, credits_valides=valides, moyenne=moyenne)
    return donnees

def emettre(db: Session, user: User, type_doc: str, etudiant_id: int, annee_id: int) -> DocumentEmis:
    if type_doc == TYPE_CERTIFICAT:
        contenu = donnees_certificat(db, etudiant_id, annee_id)
    else:
        contenu = donnees_releve(db, etudiant_id, annee_id)

    today = date.today()
    document = DocumentEmis(
        type=type_doc,
        numero=_prochain_numero(db, type_doc, today),
        etudiant_id=etudiant_id,
        annee_id=annee_id,
        date_emission=today,
        contenu=contenu,
        cree_par_id=user.id,
    )
    db.add(document)

    libelle = "certificat de scolarité" if type_doc == TYPE_CERTIFICAT else "relevé de notes"
    notifier_etudiant(db, etudiant_id, "Nouveau document disponible",
                      f"Votre {libelle} ({document.numero}) est disponible.")
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ConflictError("Numéro de document déjà attribué, veuillez réessayer")
    db.refresh(document)
    return document


def get_pdf(db: Session, user: User, document_id: int) -> tuple[DocumentEmis, bytes]:
    document = get_or_404(db, DocumentEmis, document_id, "Document")

    if user.role not in ROLES_EMISSION:
        # RG-11 : un étudiant ne lit que ses propres documents ; les autres rôles sont refusés
        etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
        if user.role != Role.ETUDIANT.value or etudiant is None or etudiant.id != document.etudiant_id:
            raise ForbiddenError("Accès réservé à la scolarité et au propriétaire du document (RG-11)")

    rendu = rendre_certificat if document.type == TYPE_CERTIFICAT else rendre_releve
    return document, rendu(document.contenu, document.numero, document.date_emission)