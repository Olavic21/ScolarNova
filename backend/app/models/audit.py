from datetime import datetime
from typing import Any

from sqlalchemy import JSON, DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class JournalOperation(Base):
    """Traçabilité des opérations sensibles : auteur, action, cible et date."""

    __tablename__ = "journal_operation"

    id: Mapped[int] = mapped_column(primary_key=True)
    utilisateur_id: Mapped[int | None] = mapped_column(ForeignKey("utilisateur.id"), index=True, nullable=True)
    action: Mapped[str] = mapped_column(String(64), index=True)
    ressource: Mapped[str] = mapped_column(String(64))
    ressource_id: Mapped[int | None] = mapped_column(nullable=True)
    details: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    cree_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)
