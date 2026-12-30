from decimal import Decimal

from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, Integer, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class AnneeAcademique(Base):
    """Année académique, par exemple « 2026-2027 »."""

    __tablename__ = "annee_academique"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(16), unique=True)
    actif: Mapped[bool] = mapped_column(Boolean, default=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)


class UniteEnseignement(Base):
    """UE rattachée à un niveau. Les crédits sont à définir par l'établissement (hypothèse)."""

    __tablename__ = "unite_enseignement"
    __table_args__ = (UniqueConstraint("niveau_id", "code", name="uq_ue_niveau_code"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    niveau_id: Mapped[int] = mapped_column(ForeignKey("niveau.id"))
    code: Mapped[str] = mapped_column(String(32))
    libelle: Mapped[str] = mapped_column(String(120))
    credits: Mapped[int | None] = mapped_column(Integer, nullable=True)
    coefficient: Mapped[Decimal] = mapped_column(Numeric(4, 2), default=Decimal("1.00"))
    volume_horaire: Mapped[int | None] = mapped_column(Integer, nullable=True)
    semestre: Mapped[str | None] = mapped_column(String(8), nullable=True)
    filiere_id: Mapped[int | None] = mapped_column(ForeignKey("filiere.id"), nullable=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    actif: Mapped[bool] = mapped_column(Boolean, default=True)


class Matiere(Base):
    """Élément d'une UE."""

    __tablename__ = "matiere"
    __table_args__ = (UniqueConstraint("ue_id", "code", name="uq_matiere_ue_code"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    ue_id: Mapped[int] = mapped_column(ForeignKey("unite_enseignement.id"))
    code: Mapped[str] = mapped_column(String(32))
    libelle: Mapped[str] = mapped_column(String(120))


class Inscription(Base):
    """Inscription d'un étudiant à un niveau pour une année (RG-01 : une seule par année)."""

    __tablename__ = "inscription"
    __table_args__ = (
        UniqueConstraint("etudiant_id", "annee_id", name="uq_inscription_etudiant_annee"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    etudiant_id: Mapped[int] = mapped_column(ForeignKey("etudiant.id"))
    niveau_id: Mapped[int] = mapped_column(ForeignKey("niveau.id"))
    annee_id: Mapped[int] = mapped_column(ForeignKey("annee_academique.id"))
    statut: Mapped[str] = mapped_column(String(16), default="active")
    filiere_id: Mapped[int | None] = mapped_column(ForeignKey("filiere.id"), nullable=True)
    date_inscription = mapped_column(Date, nullable=True)
    type_inscription: Mapped[str | None] = mapped_column(String(32), nullable=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)


class Affectation(Base):
    """Enseignant affecté à une UE pour une année (base de RG-06)."""

    __tablename__ = "affectation"
    __table_args__ = (
        UniqueConstraint("enseignant_id", "ue_id", "annee_id", name="uq_affectation"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    enseignant_id: Mapped[int] = mapped_column(ForeignKey("enseignant.id"))
    ue_id: Mapped[int] = mapped_column(ForeignKey("unite_enseignement.id"))
    annee_id: Mapped[int] = mapped_column(ForeignKey("annee_academique.id"))