from pydantic import BaseModel, ConfigDict, Field


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    role: str
    actif: bool


class UserCreate(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=8, max_length=128)
    role: str = Field(pattern="^(administrateur|scolarite|enseignant|etudiant|administratif)$")
    actif: bool = True


class UserUpdate(BaseModel):
    role: str | None = Field(
        default=None, pattern="^(administrateur|scolarite|enseignant|etudiant|administratif)$"
    )
    actif: bool | None = None
