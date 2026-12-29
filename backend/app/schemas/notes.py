from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class NoteCreate(BaseModel):
    inscription_id: int
    ue_id: int
    valeur: float = Field(ge=0, le=20)  # RG-07


class NoteUpdate(BaseModel):
    valeur: float = Field(ge=0, le=20)


class NoteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    inscription_id: int
    ue_id: int
    valeur: float
    statut: str

    @field_validator("valeur", mode="before")
    @classmethod
    def decimal_to_float(cls, value):
        # La base renvoie un Decimal ; l'API expose un nombre
        return float(value) if isinstance(value, Decimal) else value