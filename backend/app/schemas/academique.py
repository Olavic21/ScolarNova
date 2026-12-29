from pydantic import BaseModel, ConfigDict, Field


class AnneeCreate(BaseModel):
    code: str = Field(min_length=4, max_length=16, examples=["2026-2027"])


class AnneeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    actif: bool


class UeCreate(BaseModel):
    niveau_id: int
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)
    credits: int | None = Field(default=None, ge=0)


class UeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    niveau_id: int
    code: str
    libelle: str
    credits: int | None
    actif: bool


class MatiereCreate(BaseModel):
    ue_id: int
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)


class MatiereRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    ue_id: int
    code: str
    libelle: str


class InscriptionCreate(BaseModel):
    etudiant_id: int
    niveau_id: int
    annee_id: int


class InscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    etudiant_id: int
    niveau_id: int
    annee_id: int
    statut: str


class AffectationCreate(BaseModel):
    enseignant_id: int
    ue_id: int
    annee_id: int


class AffectationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    enseignant_id: int
    ue_id: int
    annee_id: int