from datetime import date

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


class DetailsEtudiant(BaseModel):
    """Mentions propres aux étudiants, toutes facultatives."""

    date_naissance: date | None = None
    lieu_naissance: str | None = Field(default=None, max_length=120)
    nom_pere: str | None = Field(default=None, max_length=120)
    nom_mere: str | None = Field(default=None, max_length=120)
    promotion: str | None = Field(default=None, max_length=16, examples=["2024-2027"])
    specialite_id: int | None = None
    sexe: str | None = None
    telephone: str | None = None
    adresse: str | None = None


class EtudiantCreate(PersonneCreate, DetailsEtudiant):
    pass


class EtudiantAvecCompteCreate(EtudiantCreate):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=8, max_length=128)


class CompteEtudiantCreate(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=8, max_length=128)


class EtudiantUpdate(PersonneUpdate, DetailsEtudiant):
    pass


class EtudiantRead(PersonneRead, DetailsEtudiant):
    pass