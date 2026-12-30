from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.academique import Inscription
from app.models.institution import Actualite, DocumentInstitutionnel, Institution, Salle, Semestre, SourceInstitutionnelle
from app.models.personnes import Etudiant
from app.models.resultat import Resultat
from app.models.user import Role, User

router = APIRouter(prefix="/api/dataset", tags=["dataset institutionnel"])


@router.get("/institution")
def institution(db: Session = Depends(get_db)):
    return db.scalars(select(Institution)).first()


@router.get("/sources")
def sources(db: Session = Depends(get_db)):
    return list(db.scalars(select(SourceInstitutionnelle).order_by(SourceInstitutionnelle.dataset_id)).all())


@router.get("/semestres")
def semestres(db: Session = Depends(get_db)):
    return list(db.scalars(select(Semestre).order_by(Semestre.ordre)).all())


@router.get("/salles")
def salles(db: Session = Depends(get_db)):
    return list(db.scalars(select(Salle).order_by(Salle.nom)).all())


@router.get("/actualites")
def actualites(db: Session = Depends(get_db)):
    return list(db.scalars(select(Actualite).order_by(Actualite.date.desc())).all())


@router.get("/documents-institutionnels")
def documents(db: Session = Depends(get_db)):
    return list(db.scalars(select(DocumentInstitutionnel).order_by(DocumentInstitutionnel.titre)).all())


@router.get("/resultats")
def mes_resultats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role == Role.ETUDIANT.value:
        etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
        if etudiant is None:
            return []
        inscription_ids = list(db.scalars(
            select(Inscription.id).where(Inscription.etudiant_id == etudiant.id)
        ).all())
        if not inscription_ids:
            return []
        return list(db.scalars(
            select(Resultat).where(Resultat.inscription_id.in_(inscription_ids))
            .order_by(Resultat.calcule_le.desc())
        ).all())
    if user.role not in (Role.ADMINISTRATEUR.value, Role.SCOLARITE.value):
        return []
    return list(db.scalars(select(Resultat).order_by(Resultat.id)).all())
