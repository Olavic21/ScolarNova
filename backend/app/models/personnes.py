from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Etudiant(Base):
    __tablename__ = "etudiant"

    id: Mapped[int] = mapped_column(primary_key=True)
    matricule: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    nom: Mapped[str] = mapped_column(String(120))
    prenom: Mapped[str] = mapped_column(String(120))
    email: Mapped[str | None] = mapped_column(String(120), nullable=True)
    actif: Mapped[bool] = mapped_column(Boolean, default=True)
    # Compte de connexion lié à cette fiche (un compte, une seule fiche)
    utilisateur_id: Mapped[int | None] = mapped_column(
        ForeignKey("utilisateur.id"), unique=True, nullable=True
    )
    # Mentions d'état civil et de scolarité (certificat de scolarité)
    date_naissance: Mapped[date | None] = mapped_column(Date, nullable=True)
    lieu_naissance: Mapped[str | None] = mapped_column(String(120), nullable=True)
    nom_pere: Mapped[str | None] = mapped_column(String(120), nullable=True)
    nom_mere: Mapped[str | None] = mapped_column(String(120), nullable=True)
    promotion: Mapped[str | None] = mapped_column(String(16), nullable=True)
    specialite_id: Mapped[int | None] = mapped_column(
        ForeignKey("specialite.id", name="fk_etudiant_specialite"), nullable=True
    )
    sexe: Mapped[str | None] = mapped_column(String(10), nullable=True)
    telephone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    adresse: Mapped[str | None] = mapped_column(String(255), nullable=True)
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)


class Enseignant(Base):
    __tablename__ = "enseignant"

    id: Mapped[int] = mapped_column(primary_key=True)
    matricule: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    nom: Mapped[str] = mapped_column(String(120))
    prenom: Mapped[str] = mapped_column(String(120))
    email: Mapped[str | None] = mapped_column(String(120), nullable=True)
    actif: Mapped[bool] = mapped_column(Boolean, default=True)
    utilisateur_id: Mapped[int | None] = mapped_column(
        ForeignKey("utilisateur.id"), unique=True, nullable=True
    )
    dataset_id: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)