from datetime import date

from sqlalchemy import JSON, Date, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class DocumentEmis(Base):
    """Document officiel émis. Le contenu est figé à l'émission (RG-12) : le PDF se régénère à l'identique."""

    __tablename__ = "document_emis"

    id: Mapped[int] = mapped_column(primary_key=True)
    numero: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    type: Mapped[str] = mapped_column(String(32))
    etudiant_id: Mapped[int] = mapped_column(ForeignKey("etudiant.id"))
    annee_id: Mapped[int] = mapped_column(ForeignKey("annee_academique.id"))
    date_emission: Mapped[date] = mapped_column(Date)
    contenu: Mapped[dict] = mapped_column(JSON)
    cree_par_id: Mapped[int] = mapped_column(ForeignKey("utilisateur.id"))