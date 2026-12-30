from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Notification(Base):
    """Message adressé à un compte utilisateur. Une notification lue n'est jamais supprimée."""

    __tablename__ = "notification"

    id: Mapped[int] = mapped_column(primary_key=True)
    utilisateur_id: Mapped[int] = mapped_column(ForeignKey("utilisateur.id"), index=True)
    titre: Mapped[str] = mapped_column(String(120))
    message: Mapped[str] = mapped_column(String(500))
    categorie: Mapped[str] = mapped_column(String(32), default="systeme", server_default="systeme")
    lue: Mapped[bool] = mapped_column(Boolean, default=False)
    cree_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())