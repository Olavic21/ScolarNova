from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.rate_limit import clear_failures, is_blocked, register_failure
from app.core.security import create_access_token, revoke_token, token_expiration
from app.models.user import User
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserRead
from app.services.auth_service import authenticate

router = APIRouter(prefix="/api/auth", tags=["authentification"])

GESTION_ROLES = {"administrateur", "scolarite", "enseignant", "administratif"}


def _issue_token(user: User) -> TokenResponse:
    token = create_access_token(user.username, user.role)
    return TokenResponse(
        access_token=token,
        role=user.role,
        expires_at=token_expiration(token),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> TokenResponse:
    client_ip = request.client.host if request.client else "inconnu"
    cle = f"{client_ip}:{payload.username}"

    if is_blocked(cle):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Trop de tentatives de connexion. Réessayez dans quelques minutes.",
            headers={"Retry-After": "300"},
        )

    user = authenticate(db, payload.username, payload.password)
    if user is None:
        register_failure(cle)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Identifiants invalides",
            headers={"WWW-Authenticate": "Bearer"},
        )

    clear_failures(cle)
    if payload.portal == "gestion" and user.role not in GESTION_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ce compte étudiant ne peut pas utiliser le portail de gestion.",
        )
    if payload.portal == "etudiant" and user.role != "etudiant":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ce compte ne possède pas le rôle étudiant.",
        )
    return _issue_token(user)


@router.post("/login/gestion", response_model=TokenResponse)
def login_gestion(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> TokenResponse:
    payload.portal = "gestion"
    return login(payload, request, db)


@router.post("/login/etudiant", response_model=TokenResponse)
def login_etudiant(payload: LoginRequest, request: Request, db: Session = Depends(get_db)) -> TokenResponse:
    payload.portal = "etudiant"
    return login(payload, request, db)


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user


@router.post("/refresh", response_model=TokenResponse)
def refresh(current_user: User = Depends(get_current_user)) -> TokenResponse:
    """Émet un nouveau jeton pour une session active, sans re-saisir les identifiants."""
    return _issue_token(current_user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer()),
) -> None:
    """Révoque le jeton courant (côté serveur) jusqu'à son expiration."""
    revoke_token(credentials.credentials)
