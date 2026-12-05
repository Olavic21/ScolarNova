from datetime import date, time

from pydantic import BaseModel, ConfigDict, Field, model_validator


class CreneauCreate(BaseModel):
    ue_id: int
    enseignant_id: int
    annee_id: int
    groupe: str = Field(min_length=1, max_length=32)
    salle: str = Field(min_length=1, max_length=32)
    jour: date
    debut: time
    fin: time

    @model_validator(mode="after")
    def fin_apres_debut(self):
        if self.fin <= self.debut:
            raise ValueError("L'heure de fin doit être postérieure à l'heure de début")
        return self


class CreneauRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    ue_id: int
    enseignant_id: int
    annee_id: int
    groupe: str
    salle: str
    jour: date
    debut: time
    fin: time
    publie: bool