from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.services.errors import ConflictError, NotFoundError


def save(db: Session, obj, conflict_message: str):
    """Enregistre l'objet ; une violation d'unicité devient une ConflictError (409)."""
    db.add(obj)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ConflictError(conflict_message)
    db.refresh(obj)
    return obj


def get_or_404(db: Session, model, obj_id: int, label: str):
    obj = db.get(model, obj_id)
    if obj is None:
        raise NotFoundError(f"{label} introuvable")
    return obj