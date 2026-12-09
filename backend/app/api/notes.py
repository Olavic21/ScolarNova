from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.user import Role, User
from app.schemas.notes import NoteCreate, NoteRead, NoteUpdate
from app.services import notes_service as service

router = APIRouter(prefix="/api/notes", tags=["notes"])

saisie = Depends(require_roles(Role.ENSEIGNANT, Role.SCOLARITE))
scolarite = Depends(require_roles(Role.SCOLARITE, Role.ADMINISTRATEUR))
etudiant = Depends(require_roles(Role.ETUDIANT))
enseignant = Depends(require_roles(Role.ENSEIGNANT))


@router.post("", response_model=NoteRead, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db), user: User = saisie):
    return service.create_note(db, user, payload.inscription_id, payload.ue_id, payload.valeur)


@router.put("/{note_id}", response_model=NoteRead)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db), user: User = saisie):
    return service.update_note(db, user, note_id, payload.valeur)


@router.post("/{note_id}/publier", response_model=NoteRead)
def publish_note(note_id: int, db: Session = Depends(get_db), _user: User = scolarite):
    return service.publier_note(db, note_id)


@router.get("", response_model=list[NoteRead])
def list_notes(db: Session = Depends(get_db), _user: User = scolarite):
    return service.list_notes(db)


@router.get("/mes-notes", response_model=list[NoteRead])
def list_mes_notes(db: Session = Depends(get_db), user: User = etudiant):
    return service.list_mes_notes(db, user)


@router.get("/mes-ues", response_model=list[NoteRead])
def list_notes_mes_ues(annee_id: int | None = None, db: Session = Depends(get_db), user: User = enseignant):
    """Notes (brouillons et publiées) des UE affectées à l'enseignant. Filtre facultatif par année."""
    return service.list_notes_enseignant(db, user, annee_id)
@router.post("/{note_id}/verrouiller", response_model=NoteRead)
def lock_note(note_id: int, db: Session = Depends(get_db), _user: User = scolarite):
    return service.verrouiller_note(db, note_id)


@router.post("/{note_id}/deverrouiller", response_model=NoteRead)
def unlock_note(note_id: int, db: Session = Depends(get_db), user: User = scolarite):
    return service.deverrouiller_note(db, user, note_id)