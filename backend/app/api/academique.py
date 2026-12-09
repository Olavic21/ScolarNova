from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import Role, User
from app.schemas.academique import (
    AffectationCreate, AffectationRead, AnneeCreate, AnneeRead,
    InscriptionCreate, InscriptionRead, MatiereCreate, MatiereRead, UeCreate, UeRead,
)
from app.services import academique_service as service

router = APIRouter(prefix="/api", tags=["académique"])

staff = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE))
any_user = Depends(get_current_user)


@router.post("/annees", response_model=AnneeRead, status_code=status.HTTP_201_CREATED)
def create_annee(payload: AnneeCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.create_annee(db, payload.code)


@router.get("/annees", response_model=list[AnneeRead])
def list_annees(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_annees(db)


@router.post("/ues", response_model=UeRead, status_code=status.HTTP_201_CREATED)
def create_ue(payload: UeCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.create_ue(db, payload.niveau_id, payload.code, payload.libelle, payload.credits)


@router.get("/ues", response_model=list[UeRead])
def list_ues(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_ues(db)


@router.post("/matieres", response_model=MatiereRead, status_code=status.HTTP_201_CREATED)
def create_matiere(payload: MatiereCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.create_matiere(db, payload.ue_id, payload.code, payload.libelle)


@router.post("/inscriptions", response_model=InscriptionRead, status_code=status.HTTP_201_CREATED)
def create_inscription(payload: InscriptionCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.create_inscription(db, payload.etudiant_id, payload.niveau_id, payload.annee_id)


@router.get("/inscriptions", response_model=list[InscriptionRead])
def list_inscriptions(db: Session = Depends(get_db), _user: User = staff):
    return service.list_inscriptions(db)


@router.post("/affectations", response_model=AffectationRead, status_code=status.HTTP_201_CREATED)
def create_affectation(payload: AffectationCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.create_affectation(db, payload.enseignant_id, payload.ue_id, payload.annee_id)


@router.get("/affectations", response_model=list[AffectationRead])
def list_affectations(db: Session = Depends(get_db), _user: User = staff):
    return service.list_affectations(db)
@router.post("/reinscriptions", response_model=InscriptionRead, status_code=status.HTTP_201_CREATED)
def create_reinscription(payload: InscriptionCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.reinscrire(db, payload.etudiant_id, payload.niveau_id, payload.annee_id)