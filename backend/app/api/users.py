from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.user import Role, User
from app.schemas.user import UserRead

router = APIRouter(prefix="/api/users", tags=["utilisateurs"])


@router.get("", response_model=list[UserRead])
def list_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles(Role.ADMINISTRATEUR)),
) -> list[User]:
    return list(db.scalars(select(User).order_by(User.username)))