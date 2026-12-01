from pydantic import BaseModel, ConfigDict, Field


class PersonneCreate(BaseModel):
    matricule: str = Field(min_length=1, max_length=32)
    nom: str = Field(min_length=1, max_length=120)
    prenom: str = Field(min_length=1, max_length=120)
    email: str | None = Field(default=None, max_length=120)


class PersonneUpdate(BaseModel):
    """Tous les champs sont facultatifs ; seuls les champs envoyés sont modifiés."""

    matricule: str | None = Field(default=None, min_length=1, max_length=32)
    nom: str | None = Field(default=None, min_length=1, max_length=120)
    prenom: str | None = Field(default=None, min_length=1, max_length=120)
    email: str | None = Field(default=None, max_length=120)


class LienCompte(BaseModel):
    utilisateur_id: int


class PersonneRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    matricule: str
    nom: str
    prenom: str
    email: str | None
    actif: bool
    utilisateur_id: int | None