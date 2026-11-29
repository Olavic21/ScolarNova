from pydantic import BaseModel, ConfigDict, Field


class ReferenceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    libelle: str
    actif: bool


# ----- Création -----

class CycleCreate(BaseModel):
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)


class CursusCreate(BaseModel):
    cycle_id: int
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)


class NiveauCreate(BaseModel):
    cursus_id: int
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)


class FiliereCreate(BaseModel):
    niveau_id: int
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)


class SpecialiteCreate(BaseModel):
    cursus_id: int
    code: str = Field(min_length=1, max_length=32)
    libelle: str = Field(min_length=1, max_length=120)


# ----- Lecture simple -----

class CycleRead(ReferenceRead):
    pass


class CursusRead(ReferenceRead):
    cycle_id: int


class NiveauRead(ReferenceRead):
    cursus_id: int


class FiliereRead(ReferenceRead):
    niveau_id: int


class SpecialiteRead(ReferenceRead):
    cursus_id: int


# ----- Lecture hiérarchique -----

class NiveauTree(ReferenceRead):
    filieres: list[FiliereRead] = []


class CursusTree(ReferenceRead):
    niveaux: list[NiveauTree] = []
    specialites: list[SpecialiteRead] = []


class CycleTree(ReferenceRead):
    cursus: list[CursusTree] = []