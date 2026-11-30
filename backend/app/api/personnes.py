from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.personnes import Enseignant, Etudiant
from app.models.user import Role, User
from app.schemas.personnes import PersonneCreate, PersonneRead, PersonneUpdate
from app.services import personnes_service as service


def build_personne_router(prefix: str, model, label: str, tag: str) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=[tag])
    staff = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE))

    @router.post("", response_model=PersonneRead, status_code=status.HTTP_201_CREATED)
    def create(payload: PersonneCreate, db: Session = Depends(get_db), _user: User = staff):
        return service.create_personne(db, model, payload.model_dump(), label)

    @router.get("", response_model=list[PersonneRead])
    def list_all(db: Session = Depends(get_db), _user: User = staff):
        return service.list_personnes(db, model)

    @router.get("/{item_id}", response_model=PersonneRead)
    def get_one(item_id: int, db: Session = Depends(get_db), _user: User = staff):
        return service.get_personne(db, model, item_id, label)

    @router.put("/{item_id}", response_model=PersonneRead)
    def update(item_id: int, payload: PersonneUpdate, db: Session = Depends(get_db), _user: User = staff):
        return service.update_personne(db, model, item_id, payload.model_dump(exclude_unset=True), label)

    @router.delete("/{item_id}", response_model=PersonneRead)
    def deactivate(item_id: int, db: Session = Depends(get_db), _user: User = staff):
        return service.desactiver_personne(db, model, item_id, label)

    return router


etudiants_router = build_personne_router("/api/etudiants", Etudiant, "étudiant", "étudiants")
enseignants_router = build_personne_router("/api/enseignants", Enseignant, "enseignant", "enseignants")