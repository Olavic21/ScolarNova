from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration lue depuis les variables d'environnement ou le fichier .env."""

    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    app_name: str = "ScolarNova API"
    database_url: str = "postgresql+psycopg://scolarnova:scolarnova@localhost:5432/scolarnova"
    test_database_url: str = "postgresql+psycopg://scolarnova:scolarnova@localhost:5432/scolarnova_test"

    jwt_secret_key: str = "valeur-de-developpement-a-remplacer"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60


@lru_cache
def get_settings() -> Settings:
    return Settings()