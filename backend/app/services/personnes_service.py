from sqlalchemy import select
from sqlalchemy.orm import Session

from app.services.common import get_or_404, save


def create_personne(db: Session, model, data: dict, label: str):
    return save(db, model(**data), f"Ce matricule existe déjà pour un {label}")


def get_personne(db: Session, model, item_id: int, label: str):
    return get_or_404(db, model, item_id, label.capitalize())


def list_personnes(db: Session, model) -> list:
    return list(db.scalars(select(model).order_by(model.nom, model.prenom)).all())


def update_personne(db: Session, model, item_id: int, data: dict, label: str):
    obj = get_or_404(db, model, item_id, label.capitalize())
    for field, value in data.items():
        setattr(obj, field, value)
    return save(db, obj, f"Ce matricule existe déjà pour un {label}")


def desactiver_personne(db: Session, model, item_id: int, label: str):
    """Désactivation logique : la fiche n'est jamais supprimée (RG-13)."""
    obj = get_or_404(db, model, item_id, label.capitalize())
    obj.actif = False
    db.commit()
    db.refresh(obj)
    return obj