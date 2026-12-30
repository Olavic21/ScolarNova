from datetime import date

from pydantic import BaseModel, ConfigDict


class DocumentRequest(BaseModel):
    etudiant_id: int
    annee_id: int


class DocumentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    numero: str
    type: str
    etudiant_id: int
    annee_id: int
    date_emission: date


class DocumentListItem(DocumentRead):
    etudiant_nom: str | None = None
    etudiant_matricule: str | None = None
    annee_code: str | None = None