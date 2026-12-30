"""Consultation du journal des opérations sensibles."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.core.pagination import PaginationParams, paginate
from app.models.audit import JournalOperation
from app.models.user import Role, User

router = APIRouter(prefix="/api/audit", tags=["journal d'audit"])
lecture = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE))


@router.get("")
def list_operations(
    params: PaginationParams = Depends(),
    q: str | None = Query(None),
    action: str | None = Query(None),
    ressource: str | None = Query(None),
    db: Session = Depends(get_db),
    _user: User = lecture,
):
    stmt = select(JournalOperation)
    if action:
        stmt = stmt.where(JournalOperation.action == action)
    if ressource:
        stmt = stmt.where(JournalOperation.ressource == ressource)
    if q:
        like = f"%{q.strip()}%"
        auteurs = select(User.id).where(User.username.ilike(like))
        stmt = stmt.where(or_(JournalOperation.action.ilike(like), JournalOperation.utilisateur_id.in_(auteurs)))
    result = paginate(db, stmt.order_by(JournalOperation.id.desc()), params)
    user_ids = {j.utilisateur_id for j in result["items"] if j.utilisateur_id}
    noms = dict(db.execute(select(User.id, User.username).where(User.id.in_(user_ids))).all()) if user_ids else {}
    result["items"] = [
        {
            "id": j.id,
            "action": j.action,
            "ressource": j.ressource,
            "ressource_id": j.ressource_id,
            "details": j.details,
            "auteur": noms.get(j.utilisateur_id, "système"),
            "cree_le": j.cree_le.isoformat() if j.cree_le else None,
        }
        for j in result["items"]
    ]
    return result
