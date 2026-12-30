from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.user import Role, User
from app.schemas.edt import CreneauCreate, CreneauRead
from app.services import audit_service
from app.services import edt_service as service

router = APIRouter(prefix="/api/edt", tags=["emploi du temps"])

scolarite = Depends(require_roles(Role.SCOLARITE, Role.ADMINISTRATEUR))
enseignant_ou_etudiant = Depends(require_roles(Role.ENSEIGNANT, Role.ETUDIANT))


@router.post("/creneaux", response_model=CreneauRead, status_code=status.HTTP_201_CREATED)
def create_creneau(payload: CreneauCreate, db: Session = Depends(get_db), _user: User = scolarite):
    return service.create_creneau(db, **payload.model_dump())


@router.get("/creneaux", response_model=list[CreneauRead])
def list_creneaux(db: Session = Depends(get_db), _user: User = scolarite):
    return service.list_creneaux(db)


@router.post("/creneaux/{creneau_id}/publier", response_model=CreneauRead)
def publish_creneau(creneau_id: int, db: Session = Depends(get_db), user: User = scolarite):
    creneau = service.publier_creneau(db, creneau_id)
    audit_service.enregistrer(db, user, "publication_creneau", "creneau", creneau_id)
    db.commit()
    return creneau


@router.get("/mes-creneaux", response_model=list[CreneauRead])
def list_mes_creneaux(db: Session = Depends(get_db), user: User = enseignant_ou_etudiant):
    return service.list_mes_creneaux(db, user)