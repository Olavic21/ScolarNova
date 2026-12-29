from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.referentiel import Specialite
from app.models.user import User
from app.services.common import get_or_404, save
from app.services.errors import ConflictError, NotFoundError


def _verifier_references(db: Session, data: dict) -> None:
    specialite_id = data.get("specialite_id")
    if specialite_id is not None:
        get_or_404(db, Specialite, specialite_id, "Spécialité")


def create_personne(db: Session, model, data: dict, label: str):
    _verifier_references(db, data)
    return save(db, model(**data), f"Ce matricule existe déjà pour un {label}")


def get_personne(db: Session, model, item_id: int, label: str):
    return get_or_404(db, model, item_id, label.capitalize())


def list_personnes(db: Session, model) -> list:
    return list(db.scalars(select(model).order_by(model.nom, model.prenom)).all())


def update_personne(db: Session, model, item_id: int, data: dict, label: str):
    obj = get_or_404(db, model, item_id, label.capitalize())
    _verifier_references(db, data)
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


def lier_compte(db: Session, model, item_id: int, utilisateur_id: int, label: str, role_attendu: str):
    """Rattache un compte à une fiche. Le compte doit avoir le rôle attendu."""
    fiche = get_or_404(db, model, item_id, label.capitalize())
    compte = db.get(User, utilisateur_id)
    if compte is None:
        raise NotFoundError("Compte utilisateur introuvable")
    if compte.role != role_attendu:
        raise ConflictError(f"Le compte doit avoir le rôle « {role_attendu} »")
    fiche.utilisateur_id = compte.id
    return save(db, fiche, "Ce compte est déjà lié à une autre fiche")