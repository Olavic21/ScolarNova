from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.referentiel import Cursus, Cycle, Filiere, Niveau, Specialite
from app.models.user import Role, User
from app.schemas.referentiel import (
    CursusCreate, CursusRead, CursusTree, CycleCreate, CycleRead, CycleTree,
    FiliereCreate, FiliereRead, NiveauCreate, NiveauRead,
    SpecialiteCreate, SpecialiteRead,
)
from app.services import referentiel_service as service

router = APIRouter(prefix="/api/referentiel", tags=["référentiel pédagogique"])

admin_only = Depends(require_roles(Role.ADMINISTRATEUR))
any_user = Depends(get_current_user)


@router.get("/arbre", response_model=list[CycleTree])
def get_tree(db: Session = Depends(get_db), _user: User = any_user):
    return service.get_tree(db)


# ----- Cycles -----

@router.post("/cycles", response_model=CycleRead, status_code=status.HTTP_201_CREATED)
def create_cycle(payload: CycleCreate, db: Session = Depends(get_db), _admin: User = admin_only):
    return service.create_cycle(db, payload.code, payload.libelle)


@router.get("/cycles", response_model=list[CycleRead])
def list_cycles(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_all(db, Cycle)


# ----- Cursus -----

@router.post("/cursus", response_model=CursusRead, status_code=status.HTTP_201_CREATED)
def create_cursus(payload: CursusCreate, db: Session = Depends(get_db), _admin: User = admin_only):
    return service.create_cursus(db, payload.cycle_id, payload.code, payload.libelle)


@router.get("/cursus", response_model=list[CursusRead])
def list_cursus(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_all(db, Cursus)


# ----- Niveaux -----

@router.post("/niveaux", response_model=NiveauRead, status_code=status.HTTP_201_CREATED)
def create_niveau(payload: NiveauCreate, db: Session = Depends(get_db), _admin: User = admin_only):
    return service.create_niveau(db, payload.cursus_id, payload.code, payload.libelle)


@router.get("/niveaux", response_model=list[NiveauRead])
def list_niveaux(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_all(db, Niveau)


# ----- Filières -----

@router.post("/filieres", response_model=FiliereRead, status_code=status.HTTP_201_CREATED)
def create_filiere(payload: FiliereCreate, db: Session = Depends(get_db), _admin: User = admin_only):
    return service.create_filiere(db, payload.niveau_id, payload.code, payload.libelle)


@router.get("/filieres", response_model=list[FiliereRead])
def list_filieres(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_all(db, Filiere)


# ----- Spécialités -----

@router.post("/specialites", response_model=SpecialiteRead, status_code=status.HTTP_201_CREATED)
def create_specialite(payload: SpecialiteCreate, db: Session = Depends(get_db), _admin: User = admin_only):
    return service.create_specialite(db, payload.cursus_id, payload.code, payload.libelle)


@router.get("/specialites", response_model=list[SpecialiteRead])
def list_specialites(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_all(db, Specialite)