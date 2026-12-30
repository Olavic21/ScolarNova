from datetime import datetime
from decimal import Decimal

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, Integer, Numeric, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Resultat(Base):
    __tablename__ = "resultat"
    __table_args__ = (
        UniqueConstraint("inscription_id", "ue_id", name="uq_resultat_inscription_ue"),
        CheckConstraint("moyenne >= 0 AND moyenne <= 20", name="ck_resultat_moyenne"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    inscription_id: Mapped[int] = mapped_column(ForeignKey("inscription.id"))
    ue_id: Mapped[int | None] = mapped_column(ForeignKey("unite_enseignement.id"), nullable=True)
    moyenne: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    decision: Mapped[str] = mapped_column(String(30))
    publie: Mapped[bool] = mapped_column(Boolean, default=False)
    calcule_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    semestre: Mapped[str | None] = mapped_column(String(8), nullable=True)
    credits_obtenus: Mapped[int | None] = mapped_column(Integer, nullable=True)
    credits_total: Mapped[int | None] = mapped_column(Integer, nullable=True)
    regle: Mapped[str | None] = mapped_column(String(255), nullable=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
