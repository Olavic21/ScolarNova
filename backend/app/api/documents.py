from fastapi import APIRouter, Depends, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import Role, User
from app.schemas.documents import DocumentRead, DocumentRequest
from app.services import documents_service as service

router = APIRouter(prefix="/api/documents", tags=["documents"])

scolarite = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE))


@router.post("/certificat-scolarite", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def certificat_scolarite(payload: DocumentRequest, db: Session = Depends(get_db), user: User = scolarite):
    return service.emettre(db, user, service.TYPE_CERTIFICAT, payload.etudiant_id, payload.annee_id)


@router.post("/releve-notes", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def releve_notes(payload: DocumentRequest, db: Session = Depends(get_db), user: User = scolarite):
    return service.emettre(db, user, service.TYPE_RELEVE, payload.etudiant_id, payload.annee_id)


@router.get("/{document_id}/pdf")
def telecharger_pdf(document_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    document, pdf = service.get_pdf(db, user, document_id)
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="document-{document.id}.pdf"'},
    )