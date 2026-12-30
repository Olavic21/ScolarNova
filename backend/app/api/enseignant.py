"""Vues Scoppées pour l'espace enseignant (RG-06 / RG-11)."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.academique import Affectation, AnneeAcademique, Inscription, UniteEnseignement
from app.models.edt import Creneau
from app.models.notes import Note
from app.models.personnes import Enseignant, Etudiant
from app.models.referentiel import Niveau
from app.models.user import Role, User
from app.services.errors import ForbiddenError

router = APIRouter(prefix="/api/enseignant", tags=["espace enseignant"])
enseignant_only = Depends(require_roles(Role.ENSEIGNANT))


def _fiche_enseignant(db: Session, user: User) -> Enseignant:
    fiche = db.scalar(select(Enseignant).where(Enseignant.utilisateur_id == user.id))
    if fiche is None:
        raise ForbiddenError("Aucune fiche enseignant liée à ce compte")
    return fiche


def _affectations(db: Session, enseignant_id: int):
    return db.execute(
        select(Affectation, UniteEnseignement, Niveau, AnneeAcademique)
        .join(UniteEnseignement, UniteEnseignement.id == Affectation.ue_id)
        .join(Niveau, Niveau.id == UniteEnseignement.niveau_id)
        .join(AnneeAcademique, AnneeAcademique.id == Affectation.annee_id)
        .where(Affectation.enseignant_id == enseignant_id)
        .order_by(AnneeAcademique.code.desc(), UniteEnseignement.code)
    ).all()


@router.get("/ues")
def mes_ues(db: Session = Depends(get_db), user: User = enseignant_only):
    fiche = _fiche_enseignant(db, user)
    lignes = _affectations(db, fiche.id)
    resultat = []
    for aff, ue, niveau, annee in lignes:
        effectif = db.scalar(
            select(func.count()).select_from(
                select(Inscription.id).where(
                    Inscription.niveau_id == ue.niveau_id,
                    Inscription.annee_id == aff.annee_id,
                    Inscription.statut == "active",
                ).subquery()
            )
        )
        notes = db.scalar(
            select(func.count()).select_from(
                select(Note.id).join(Inscription, Inscription.id == Note.inscription_id)
                .where(Note.ue_id == ue.id, Inscription.annee_id == aff.annee_id).subquery()
            )
        )
        resultat.append({
            "affectation_id": aff.id,
            "ue_id": ue.id,
            "code": ue.code,
            "libelle": ue.libelle,
            "credits": ue.credits,
            "niveau_id": niveau.id,
            "niveau_code": niveau.code,
            "annee_id": annee.id,
            "annee_code": annee.code,
            "effectif": effectif or 0,
            "notes_saisies": notes or 0,
        })
    return resultat


@router.get("/classes")
def mes_classes(db: Session = Depends(get_db), user: User = enseignant_only):
    fiche = _fiche_enseignant(db, user)
    lignes = _affectations(db, fiche.id)
    classes = []
    for aff, ue, niveau, annee in lignes:
        groupes = db.scalars(
            select(Creneau.groupe).where(
                Creneau.enseignant_id == fiche.id,
                Creneau.ue_id == ue.id,
                Creneau.annee_id == aff.annee_id,
            ).distinct().order_by(Creneau.groupe)
        ).all()
        effectif = db.scalar(
            select(func.count()).select_from(
                select(Inscription.id).where(
                    Inscription.niveau_id == niveau.id,
                    Inscription.annee_id == annee.id,
                    Inscription.statut == "active",
                ).subquery()
            )
        ) or 0
        for groupe in (groupes or ["Classe complète"]):
            classes.append({
                "groupe": groupe,
                "ue_id": ue.id,
                "ue_code": ue.code,
                "ue_libelle": ue.libelle,
                "niveau_code": niveau.code,
                "annee_code": annee.code,
                "annee_id": annee.id,
                "effectif": effectif,
            })
    return classes


@router.get("/etudiants")
def mes_etudiants(
    ue_id: int | None = Query(None),
    annee_id: int | None = Query(None),
    db: Session = Depends(get_db),
    user: User = enseignant_only,
):
    """Étudiants des UE affectées, avec l'état de saisie de leur note (pour la saisie en lot)."""
    fiche = _fiche_enseignant(db, user)
    lignes = _affectations(db, fiche.id)
    cibles = [
        (aff, ue) for aff, ue, _niveau, _annee in lignes
        if (ue_id is None or ue.id == ue_id) and (annee_id is None or aff.annee_id == annee_id)
    ]
    if ue_id is not None and not cibles:
        raise ForbiddenError("Vous n'êtes pas affecté à cette UE")

    resultat = []
    for aff, ue in cibles:
        inscriptions = db.execute(
            select(Inscription, Etudiant, Note)
            .join(Etudiant, Etudiant.id == Inscription.etudiant_id)
            .outerjoin(
                Note,
                (Note.inscription_id == Inscription.id) & (Note.ue_id == ue.id),
            )
            .where(
                Inscription.niveau_id == ue.niveau_id,
                Inscription.annee_id == aff.annee_id,
                Inscription.statut == "active",
            )
            .order_by(Etudiant.nom, Etudiant.prenom)
        ).all()
        for ins, etudiant, note in inscriptions:
            resultat.append({
                "inscription_id": ins.id,
                "etudiant_id": etudiant.id,
                "matricule": etudiant.matricule,
                "nom": etudiant.nom,
                "prenom": etudiant.prenom,
                "email": etudiant.email,
                "actif": etudiant.actif,
                "ue_id": ue.id,
                "ue_code": ue.code,
                "ue_libelle": ue.libelle,
                "annee_id": aff.annee_id,
                "note_id": note.id if note else None,
                "note_valeur": float(note.valeur) if note else None,
                "note_statut": note.statut if note else None,
            })
    return resultat
