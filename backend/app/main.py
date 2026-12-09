from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.academique import router as academique_router
from app.api.auth import router as auth_router
from app.api.documents import router as documents_router
from app.api.edt import router as edt_router
from app.api.health import router as health_router
from app.api.notes import router as notes_router
from app.api.notifications import router as notifications_router
from app.api.personnes import enseignants_router, etudiants_router, personnel_router
from app.api.referentiel import router as referentiel_router
from app.api.users import router as users_router
from app.core.config import get_settings
from app.services.errors import ConflictError, ForbiddenError, NotFoundError

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.12.0",
    description="API REST de gestion de la scolarité ScolarNova.",
)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(referentiel_router)
app.include_router(etudiants_router)
app.include_router(enseignants_router)
app.include_router(personnel_router)
app.include_router(academique_router)
app.include_router(notes_router)
app.include_router(documents_router)
app.include_router(edt_router)
app.include_router(notifications_router)


@app.exception_handler(NotFoundError)
def handle_not_found(request: Request, exc: NotFoundError) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": str(exc)})


@app.exception_handler(ConflictError)
def handle_conflict(request: Request, exc: ConflictError) -> JSONResponse:
    return JSONResponse(status_code=409, content={"detail": str(exc)})


@app.exception_handler(ForbiddenError)
def handle_forbidden(request: Request, exc: ForbiddenError) -> JSONResponse:
    return JSONResponse(status_code=403, content={"detail": str(exc)})