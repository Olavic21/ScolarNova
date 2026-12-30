from datetime import date

from sqlalchemy import Boolean, Date, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Institution(Base):
    __tablename__ = "institution"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[str] = mapped_column(String(32), unique=True)
    nom: Mapped[str] = mapped_column(String(255))
    sigle: Mapped[str] = mapped_column(String(32))
    date_creation: Mapped[date | None] = mapped_column(Date, nullable=True)
    ville: Mapped[str | None] = mapped_column(String(120), nullable=True)
    pays: Mapped[str | None] = mapped_column(String(120), nullable=True)
    adresse_postale: Mapped[str | None] = mapped_column(String(255), nullable=True)
    telephone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    fax: Mapped[str | None] = mapped_column(String(32), nullable=True)
    email: Mapped[str | None] = mapped_column(String(120), nullable=True)
    site_web: Mapped[str | None] = mapped_column(String(255), nullable=True)
    missions: Mapped[list | None] = mapped_column(JSON, nullable=True)
    niveau_confiance: Mapped[str | None] = mapped_column(String(16), nullable=True)
    source_id: Mapped[str | None] = mapped_column(String(32), nullable=True)


class Semestre(Base):
    __tablename__ = "semestre"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[str] = mapped_column(String(32), unique=True)
    code: Mapped[str] = mapped_column(String(8), unique=True)
    ordre: Mapped[int] = mapped_column(Integer)
    note: Mapped[str | None] = mapped_column(String(255), nullable=True)


class Salle(Base):
    __tablename__ = "salle"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[str] = mapped_column(String(32), unique=True)
    nom: Mapped[str] = mapped_column(String(120), unique=True)
    capacite: Mapped[int] = mapped_column(Integer)
    dataset_type: Mapped[str | None] = mapped_column(String(32), nullable=True)


class SourceInstitutionnelle(Base):
    __tablename__ = "source_institutionnelle"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[str] = mapped_column(String(32), unique=True)
    titre: Mapped[str] = mapped_column(String(255))
    url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    type_source: Mapped[str | None] = mapped_column(String(64), nullable=True)
    date_publication: Mapped[date | None] = mapped_column(Date, nullable=True)
    date_consultation: Mapped[date | None] = mapped_column(Date, nullable=True)


class Actualite(Base):
    __tablename__ = "actualite"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[str] = mapped_column(String(32), unique=True)
    titre: Mapped[str] = mapped_column(String(255))
    date: Mapped[date] = mapped_column(Date)
    categorie: Mapped[str | None] = mapped_column(String(64), nullable=True)
    url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    image: Mapped[str | None] = mapped_column(String(500), nullable=True)
    description: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    source_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    niveau_confiance: Mapped[str | None] = mapped_column(String(16), nullable=True)


class DocumentInstitutionnel(Base):
    __tablename__ = "document_institutionnel"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[str] = mapped_column(String(32), unique=True)
    titre: Mapped[str] = mapped_column(String(255))
    type: Mapped[str] = mapped_column(String(64))
    annee: Mapped[str | None] = mapped_column(String(16), nullable=True)
    url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    date_publication: Mapped[date | None] = mapped_column(Date, nullable=True)
    source_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    niveau_confiance: Mapped[str | None] = mapped_column(String(16), nullable=True)
