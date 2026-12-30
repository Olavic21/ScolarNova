from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, Numeric, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Note(Base):
    """Note d'une inscription dans une UE. Une seule note par inscription et par UE."""

    __tablename__ = "note"
    __table_args__ = (
        UniqueConstraint("inscription_id", "ue_id", name="uq_note_inscription_ue"),
        CheckConstraint("valeur >= 0 AND valeur <= 20", name="ck_note_valeur"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    inscription_id: Mapped[int] = mapped_column(ForeignKey("inscription.id"))
    ue_id: Mapped[int] = mapped_column(ForeignKey("unite_enseignement.id"))
    valeur: Mapped[Decimal] = mapped_column(Numeric(4, 2))
    statut: Mapped[str] = mapped_column(String(12), default="brouillon")
    saisi_par_id: Mapped[int] = mapped_column(ForeignKey("utilisateur.id"))
    note_cc: Mapped[Decimal | None] = mapped_column(Numeric(4, 2), nullable=True)
    note_tp: Mapped[Decimal | None] = mapped_column(Numeric(4, 2), nullable=True)
    note_examen: Mapped[Decimal | None] = mapped_column(Numeric(4, 2), nullable=True)
    credits_obtenus: Mapped[int | None] = mapped_column(Integer, nullable=True)
    ponderation: Mapped[str | None] = mapped_column(String(64), nullable=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)


class NoteHistorique(Base):
    """Trace des modifications d'une note publiée (RG-08)."""

    __tablename__ = "note_historique"

    id: Mapped[int] = mapped_column(primary_key=True)
    note_id: Mapped[int] = mapped_column(ForeignKey("note.id"))
    ancienne_valeur: Mapped[Decimal] = mapped_column(Numeric(4, 2))
    nouvelle_valeur: Mapped[Decimal] = mapped_column(Numeric(4, 2))
    auteur_id: Mapped[int] = mapped_column(ForeignKey("utilisateur.id"))
    modifie_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())