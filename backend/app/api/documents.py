from typing import Literal

from fastapi import APIRouter, Depends, status
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.academique import AnneeAcademique
from app.models.documents import DocumentEmis
from app.models.personnes import Etudiant
from app.models.user import Role, User
from app.schemas.documents import DocumentListItem, DocumentRead, DocumentRequest
from app.services import audit_service
from app.services import documents_service as service

router = APIRouter(prefix="/api/documents", tags=["documents"])

scolarite = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE))


def _emettre(db: Session, user: User, type_doc: str, payload: DocumentRequest) -> DocumentRead:
    document = service.emettre(db, user, type_doc, payload.etudiant_id, payload.annee_id)
    audit_service.enregistrer(db, user, "emission_document", "document_emis", document.id,
                              {"type": type_doc, "numero": document.numero})
    db.commit()
    return document


@router.post("/certificat-scolarite", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def certificat_scolarite(payload: DocumentRequest, db: Session = Depends(get_db), user: User = scolarite):
    return _emettre(db, user, service.TYPE_CERTIFICAT, payload)


@router.post("/releve-notes", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def releve_notes(payload: DocumentRequest, db: Session = Depends(get_db), user: User = scolarite):
    return _emettre(db, user, service.TYPE_RELEVE, payload)


@router.post("/attestation-reussite", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
def attestation_reussite(payload: DocumentRequest, db: Session = Depends(get_db), user: User = scolarite):
    return _emettre(db, user, service.TYPE_ATTESTATION, payload)


@router.get("", response_model=list[DocumentListItem])
def list_documents(
    type: Literal["certificat_scolarite", "releve_notes", "attestation_reussite"] | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Documents émis : tout pour la scolarité, uniquement les siens pour un étudiant (RG-11)."""
    if user.role not in service.ROLES_EMISSION and user.role != Role.ETUDIANT.value:
        from app.services.errors import ForbiddenError
        raise ForbiddenError("Accès réservé à la scolarité et aux étudiants")

    stmt = (
        select(DocumentEmis, Etudiant, AnneeAcademique)
        .join(Etudiant, Etudiant.id == DocumentEmis.etudiant_id)
        .join(AnneeAcademique, AnneeAcademique.id == DocumentEmis.annee_id)
    )
    if user.role == Role.ETUDIANT.value:
        etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
        if etudiant is None:
            return []
        stmt = stmt.where(DocumentEmis.etudiant_id == etudiant.id)
    if type is not None:
        stmt = stmt.where(DocumentEmis.type == type)
    stmt = stmt.order_by(DocumentEmis.id.desc())

    return [
        DocumentListItem(
            id=doc.id, numero=doc.numero, type=doc.type, etudiant_id=doc.etudiant_id,
            annee_id=doc.annee_id, date_emission=doc.date_emission,
            etudiant_nom=f"{etudiant.prenom} {etudiant.nom}",
            etudiant_matricule=etudiant.matricule,
            annee_code=annee.code,
        )
        for doc, etudiant, annee in db.execute(stmt).all()
    ]


@router.get("/{document_id}/pdf")
def telecharger_pdf(document_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    document, pdf = service.get_pdf(db, user, document_id)
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="document-{document.id}.pdf"'},
    )
