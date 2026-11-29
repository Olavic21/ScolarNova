from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.health import router as health_router
from app.api.users import router as users_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.2.0",
    description="API REST de gestion de la scolarité ScolarNova.",
)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(users_router)