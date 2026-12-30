from datetime import datetime, timedelta, timezone
from uuid import uuid4

import bcrypt
import jwt

from app.core.config import get_settings

# Révocation des jetons déconnectés (en mémoire pour une instance unique).
# En déploiement multi-instances, substituer un store partagé (Redis / table PostgreSQL).
_revoked_jti: set[str] = set()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))


def create_access_token(username: str, role: str) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    expire = now + timedelta(minutes=settings.jwt_expire_minutes)
    payload = {
        "sub": username,
        "role": role,
        "iat": now,
        "exp": expire,
        "jti": str(uuid4()),
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict:
    """Lève jwt.InvalidTokenError si le jeton est invalide, expiré ou révoqué."""
    settings = get_settings()
    payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
    if payload.get("jti") in _revoked_jti:
        raise jwt.InvalidTokenError("Jeton révoqué")
    return payload


def revoke_token(token: str) -> None:
    """Révoque un jeton valide jusqu'à son expiration naturelle."""
    payload = decode_access_token(token)
    jti = payload.get("jti")
    if jti:
        _revoked_jti.add(jti)


def token_expiration(token: str) -> datetime:
    payload = jwt.decode(
        token,
        get_settings().jwt_secret_key,
        algorithms=[get_settings().jwt_algorithm],
        options={"verify_exp": False},
    )
    return datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
