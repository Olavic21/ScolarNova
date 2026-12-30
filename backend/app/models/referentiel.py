from sqlalchemy import Boolean, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Cycle(Base):
    """Niveau de formation : Licence ou Master."""

    __tablename__ = "cycle"

    id: Mapped[int] = mapped_column(primary_key=True)
    code: Mapped[str] = mapped_column(String(32), unique=True)
    libelle: Mapped[str] = mapped_column(String(120))
    actif: Mapped[bool] = mapped_column(Boolean, default=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)
    niveau_confiance: Mapped[str | None] = mapped_column(String(16), nullable=True)

    cursus: Mapped[list["Cursus"]] = relationship(back_populates="cycle", order_by="Cursus.code")


class Cursus(Base):
    """Grande voie de formation rattachée à un cycle (ITT, IPT, Ingénieurs, Administrateurs)."""

    __tablename__ = "cursus"
    __table_args__ = (UniqueConstraint("cycle_id", "code", name="uq_cursus_cycle_code"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    cycle_id: Mapped[int] = mapped_column(ForeignKey("cycle.id"))
    code: Mapped[str] = mapped_column(String(32))
    libelle: Mapped[str] = mapped_column(String(120))
    actif: Mapped[bool] = mapped_column(Boolean, default=True)

    cycle: Mapped[Cycle] = relationship(back_populates="cursus")
    niveaux: Mapped[list["Niveau"]] = relationship(back_populates="cursus", order_by="Niveau.code")
    specialites: Mapped[list["Specialite"]] = relationship(back_populates="cursus", order_by="Specialite.code")


class Niveau(Base):
    """Année d'étude au sein d'un cursus (ITT1, ITT2, ITT3, IT1, ADM1...)."""

    __tablename__ = "niveau"
    __table_args__ = (UniqueConstraint("cursus_id", "code", name="uq_niveau_cursus_code"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    cursus_id: Mapped[int] = mapped_column(ForeignKey("cursus.id"))
    code: Mapped[str] = mapped_column(String(32))
    libelle: Mapped[str] = mapped_column(String(120))
    actif: Mapped[bool] = mapped_column(Boolean, default=True)

    cursus: Mapped[Cursus] = relationship(back_populates="niveaux")
    filieres: Mapped[list["Filiere"]] = relationship(back_populates="niveau", order_by="Filiere.code")


class Filiere(Base):
    """Subdivision d'un niveau (RG-04 : une filière appartient à un seul niveau)."""

    __tablename__ = "filiere"

    id: Mapped[int] = mapped_column(primary_key=True)
    niveau_id: Mapped[int] = mapped_column(ForeignKey("niveau.id"))
    code: Mapped[str] = mapped_column(String(32), unique=True)
    libelle: Mapped[str] = mapped_column(String(120))
    actif: Mapped[bool] = mapped_column(Boolean, default=True)
    historique: Mapped[bool] = mapped_column(Boolean, default=False)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)

    niveau: Mapped[Niveau] = relationship(back_populates="filieres")


class Specialite(Base):
    """Orientation de formation rattachée à un cursus (hypothèse H-06 : rattachement au cursus)."""

    __tablename__ = "specialite"
    __table_args__ = (UniqueConstraint("cursus_id", "code", name="uq_specialite_cursus_code"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    cursus_id: Mapped[int] = mapped_column(ForeignKey("cursus.id"))
    code: Mapped[str] = mapped_column(String(32))
    libelle: Mapped[str] = mapped_column(String(120))
    actif: Mapped[bool] = mapped_column(Boolean, default=True)

    cursus: Mapped[Cursus] = relationship(back_populates="specialites")