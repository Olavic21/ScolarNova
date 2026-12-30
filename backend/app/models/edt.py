from datetime import date, time

from sqlalchemy import Boolean, CheckConstraint, Date, ForeignKey, String, Time
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Creneau(Base):
    """Créneau planifié. Il n'est visible qu'une fois publié."""

    __tablename__ = "creneau"
    __table_args__ = (
        CheckConstraint("fin > debut", name="ck_creneau_horaires"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    ue_id: Mapped[int] = mapped_column(ForeignKey("unite_enseignement.id"))
    enseignant_id: Mapped[int] = mapped_column(ForeignKey("enseignant.id"))
    annee_id: Mapped[int] = mapped_column(ForeignKey("annee_academique.id"))
    groupe: Mapped[str] = mapped_column(String(32))
    salle: Mapped[str] = mapped_column(String(32))
    jour: Mapped[date] = mapped_column(Date)
    debut: Mapped[time] = mapped_column(Time)
    fin: Mapped[time] = mapped_column(Time)
    publie: Mapped[bool] = mapped_column(Boolean, default=False)
    salle_id: Mapped[int | None] = mapped_column(ForeignKey("salle.id"), nullable=True)