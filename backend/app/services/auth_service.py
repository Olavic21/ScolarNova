from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import verify_password
from app.models.user import User


def authenticate(db: Session, username: str, password: str) -> User | None:
    """Renvoie l'utilisateur si les identifiants sont corrects et le compte actif, sinon None."""
    user = db.scalar(select(User).where(User.username == username))
    if user is None or not user.actif:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user