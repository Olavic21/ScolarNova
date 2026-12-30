from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration lue depuis les variables d'environnement ou le fichier .env."""

    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    app_name: str = "SIGIS API"
    # Identifiants PostgreSQL historiques conservés pour compatibilité avec les données existantes
    database_url: str = "postgresql+psycopg://scolarnova:scolarnova@localhost:5433/scolarnova"
    test_database_url: str = "postgresql+psycopg://scolarnova:scolarnova@localhost:5433/scolarnova_test"

    jwt_secret_key: str = "sigis-developpement-secret-a-remplacer-en-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    def model_post_init(self, __context) -> None:
        if len(self.jwt_secret_key) < 32:
            raise ValueError(
                "JWT_SECRET_KEY doit contenir au moins 32 caractères (voir .env.example)"
            )


@lru_cache
def get_settings() -> Settings:
    return Settings()