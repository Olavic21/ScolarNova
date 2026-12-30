from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.academique import router as academique_router
from app.api.audit import router as audit_router
from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.dataset import router as dataset_router
from app.api.documents import router as documents_router
from app.api.edt import router as edt_router
from app.api.enseignant import router as enseignant_router
from app.api.health import router as health_router
from app.api.notes import router as notes_router
from app.api.notifications import router as notifications_router
from app.api.profil import router as profil_router
from app.api.recherche import router as recherche_router
from app.api.personnes import enseignants_router, etudiants_router, personnel_router
from app.api.referentiel import router as referentiel_router
from app.api.users import router as users_router
from app.core.config import get_settings
from app.services.errors import ConflictError, ForbiddenError, NotFoundError

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description=(
        "SIGIS (Système Intégré de Gestion des Informations Scolaires) — "
        "API REST de gestion académique, administrative et pédagogique."
    ),
    contact={"name": "Équipe SIGIS", "email": "sigis@supptic.cm"},
    license_info={"name": "Projet académique SIGIS"},
)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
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
app.include_router(dashboard_router)
app.include_router(enseignant_router)
app.include_router(recherche_router)
app.include_router(profil_router)
app.include_router(audit_router)
app.include_router(dataset_router)


@app.exception_handler(NotFoundError)
def handle_not_found(request: Request, exc: NotFoundError) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": str(exc)})


@app.exception_handler(ConflictError)
def handle_conflict(request: Request, exc: ConflictError) -> JSONResponse:
    return JSONResponse(status_code=409, content={"detail": str(exc)})


@app.exception_handler(ForbiddenError)
def handle_forbidden(request: Request, exc: ForbiddenError) -> JSONResponse:
    return JSONResponse(status_code=403, content={"detail": str(exc)})