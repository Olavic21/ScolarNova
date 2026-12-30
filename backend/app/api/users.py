from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.core.pagination import PaginationParams, paginate
from app.core.security import hash_password
from app.models.user import Role, User
from app.schemas.user import UserCreate, UserRead, UserUpdate
from app.services import audit_service
from app.services.errors import ConflictError, NotFoundError

router = APIRouter(prefix="/api/users", tags=["utilisateurs"])

admin_only = Depends(require_roles(Role.ADMINISTRATEUR))

PERMISSIONS = {
    "administrateur": ["gestion_comptes", "referentiel", "statistiques", "audit", "toutes_operations"],
    "scolarite": ["dossiers", "inscriptions", "notes", "publication", "documents", "edt", "audit_lecture"],
    "enseignant": ["mes_ues", "saisie_notes", "mes_creneaux"],
    "etudiant": ["mon_profil", "mes_notes", "mes_documents", "mes_creneaux"],
    "administratif": ["donnees_personnelles"],
}


@router.get("/roles")
def list_roles(_admin: User = admin_only):
    return [{"code": role.value, "permissions": PERMISSIONS[role.value]} for role in Role]


@router.get("", response_model=list[UserRead])
def list_users(
    q: str | None = Query(None, description="Recherche par identifiant"),
    role: Role | None = Query(None),
    db: Session = Depends(get_db),
    _admin: User = admin_only,
):
    stmt = select(User)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(User.username.ilike(like)))
    if role is not None:
        stmt = stmt.where(User.role == role.value)
    return list(db.scalars(stmt.order_by(User.username)).all())


@router.get("/pages", response_model=dict)
def list_users_paginated(
    params: PaginationParams = Depends(),
    q: str | None = None,
    role: Role | None = None,
    db: Session = Depends(get_db),
    _admin: User = admin_only,
):
    stmt = select(User)
    if q:
        stmt = stmt.where(User.username.ilike(f"%{q.strip()}%"))
    if role is not None:
        stmt = stmt.where(User.role == role.value)
    result = paginate(db, stmt.order_by(User.username), params)
    result["items"] = [UserRead.model_validate(u).model_dump() for u in result["items"]]
    return result


@router.post("", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreate, db: Session = Depends(get_db), admin: User = admin_only):
    if payload.role == Role.ETUDIANT.value:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Créez les comptes étudiants depuis leur dossier afin de lier le compte à la fiche.",
        )
    if db.scalar(select(User).where(User.username == payload.username)):
        raise ConflictError("Ce nom d'utilisateur existe déjà")
    user = User(
        username=payload.username,
        password_hash=hash_password(payload.password),
        role=payload.role,
        actif=payload.actif,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    audit_service.enregistrer(db, admin, "creation_compte", "utilisateur", user.id,
                              {"username": user.username, "role": user.role})
    db.commit()
    return user


@router.patch("/{user_id}", response_model=UserRead)
def update_user(user_id: int, payload: UserUpdate, db: Session = Depends(get_db), admin: User = admin_only):
    user = db.get(User, user_id)
    if user is None:
        raise NotFoundError("Utilisateur introuvable")
    if payload.role is not None and payload.role != user.role and (
        payload.role == Role.ETUDIANT.value or user.role == Role.ETUDIANT.value
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Le rôle étudiant est réservé aux comptes liés à une fiche étudiant.",
        )
    if user_id == admin.id and (payload.actif is False or (payload.role and payload.role != admin.role)):
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas désactiver ou dégrader votre propre compte")
    changements = payload.model_dump(exclude_unset=True)
    for cle, valeur in changements.items():
        setattr(user, cle, valeur)
    db.commit()
    db.refresh(user)
    audit_service.enregistrer(db, admin, "modification_compte", "utilisateur", user.id, changements)
    db.commit()
    return user
