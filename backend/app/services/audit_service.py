"""Journalisation des opérations sensibles (auteur + date + cible)."""

from typing import Any

from sqlalchemy.orm import Session

from app.models.audit import JournalOperation
from app.models.user import User


def enregistrer(
    db: Session,
    user: User | None,
    action: str,
    ressource: str,
    ressource_id: int | None = None,
    details: dict[str, Any] | None = None,
) -> JournalOperation:
    """Ajoute une entrée au journal. Le commit est effectué par l'appelant."""
    entree = JournalOperation(
        utilisateur_id=user.id if user else None,
        action=action,
        ressource=ressource,
        ressource_id=ressource_id,
        details=details,
    )
    db.add(entree)
    return entree
