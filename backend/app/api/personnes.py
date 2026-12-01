from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.personnes import Enseignant, Etudiant
from app.models.user import Role, User
from app.schemas.personnes import LienCompte, PersonneCreate, PersonneRead, PersonneUpdate
from app.services import personnes_service as service

STAFF_ROLES = (Role.ADMINISTRATEUR, Role.SCOLARITE)


def build_personne_router(prefix: str, model, label: str, tag: str, owner_role: Role) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=[tag])
    staff = Depends(require_roles(*STAFF_ROLES))
    authenticated = Depends(get_current_user)
    staff_values = {role.value for role in STAFF_ROLES}

    @router.post("", response_model=PersonneRead, status_code=status.HTTP_201_CREATED)
    def create(payload: PersonneCreate, db: Session = Depends(get_db), _user: User = staff):
        return service.create_personne(db, model, payload.model_dump(), label)

    @router.get("", response_model=list[PersonneRead])
    def list_all(db: Session = Depends(get_db), _user: User = staff):
        return service.list_personnes(db, model)

    @router.get("/{item_id}", response_model=PersonneRead)
    def get_one(item_id: int, db: Session = Depends(get_db), user: User = authenticated):
        fiche = service.get_personne(db, model, item_id, label)
        if user.role in staff_values:
            return fiche
        # Un étudiant (ou enseignant) ne lit que la fiche qui lui est liée (RG-11)
        if user.role == owner_role.value and fiche.utilisateur_id == user.id:
            return fiche
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Accès refusé pour ce dossier")

    @router.put("/{item_id}", response_model=PersonneRead)
    def update(item_id: int, payload: PersonneUpdate, db: Session = Depends(get_db), _user: User = staff):
        return service.update_personne(db, model, item_id, payload.model_dump(exclude_unset=True), label)

    @router.put("/{item_id}/compte", response_model=PersonneRead)
    def link_account(item_id: int, payload: LienCompte, db: Session = Depends(get_db), _user: User = staff):
        return service.lier_compte(db, model, item_id, payload.utilisateur_id, label, owner_role.value)

    @router.delete("/{item_id}", response_model=PersonneRead)
    def deactivate(item_id: int, db: Session = Depends(get_db), _user: User = staff):
        return service.desactiver_personne(db, model, item_id, label)

    return router


etudiants_router = build_personne_router("/api/etudiants", Etudiant, "étudiant", "étudiants", Role.ETUDIANT)
enseignants_router = build_personne_router("/api/enseignants", Enseignant, "enseignant", "enseignants", Role.ENSEIGNANT)