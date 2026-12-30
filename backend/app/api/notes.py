from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.notes import NoteHistorique
from app.models.user import Role, User
from app.schemas.notes import NoteCreate, NoteRead, NoteUpdate
from app.services import audit_service
from app.services import notes_service as service

router = APIRouter(prefix="/api/notes", tags=["notes"])

saisie = Depends(require_roles(Role.ENSEIGNANT, Role.SCOLARITE))
scolarite = Depends(require_roles(Role.SCOLARITE, Role.ADMINISTRATEUR))
etudiant = Depends(require_roles(Role.ETUDIANT))
enseignant = Depends(require_roles(Role.ENSEIGNANT))


def _audit(db: Session, user: User, action: str, note_id: int, details=None):
    audit_service.enregistrer(db, user, action, "note", note_id, details)
    db.commit()


@router.post("", response_model=NoteRead, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db), user: User = saisie):
    note = service.create_note(db, user, payload.inscription_id, payload.ue_id, payload.valeur)
    _audit(db, user, "saisie_note", note.id, {"valeur": payload.valeur})
    return note


@router.put("/{note_id}", response_model=NoteRead)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db), user: User = saisie):
    note = service.update_note(db, user, note_id, payload.valeur)
    _audit(db, user, "modification_note", note_id, {"valeur": payload.valeur})
    return note


@router.post("/{note_id}/publier", response_model=NoteRead)
def publish_note(note_id: int, db: Session = Depends(get_db), user: User = scolarite):
    note = service.publier_note(db, note_id)
    _audit(db, user, "publication_note", note_id)
    return note


@router.get("", response_model=list[NoteRead])
def list_notes(db: Session = Depends(get_db), _user: User = scolarite):
    return service.list_notes(db)


@router.get("/historique", response_model=list[dict])
def list_historique(db: Session = Depends(get_db), _user: User = scolarite):
    """ Historique des modifications et déverrouillages de notes (RG-08). """
    lignes = db.scalars(select(NoteHistorique).order_by(NoteHistorique.id.desc())).all()
    return [
        {
            "id": ligne.id,
            "note_id": ligne.note_id,
            "ancienne_valeur": float(ligne.ancienne_valeur),
            "nouvelle_valeur": float(ligne.nouvelle_valeur),
            "auteur_id": ligne.auteur_id,
            "modifie_le": ligne.modifie_le.isoformat() if ligne.modifie_le else None,
        }
        for ligne in lignes
    ]


@router.get("/mes-notes", response_model=list[NoteRead])
def list_mes_notes(db: Session = Depends(get_db), user: User = etudiant):
    return service.list_mes_notes(db, user)


@router.get("/mes-ues", response_model=list[NoteRead])
def list_notes_mes_ues(annee_id: int | None = None, db: Session = Depends(get_db), user: User = enseignant):
    """Notes (brouillons et publiées) des UE affectées à l'enseignant. Filtre facultatif par année."""
    return service.list_notes_enseignant(db, user, annee_id)


@router.post("/{note_id}/verrouiller", response_model=NoteRead)
def lock_note(note_id: int, db: Session = Depends(get_db), user: User = scolarite):
    note = service.verrouiller_note(db, note_id)
    _audit(db, user, "verrouillage_note", note_id)
    return note


@router.post("/{note_id}/deverrouiller", response_model=NoteRead)
def unlock_note(note_id: int, db: Session = Depends(get_db), user: User = scolarite):
    note = service.deverrouiller_note(db, user, note_id)
    _audit(db, user, "deverrouillage_note", note_id)
    return note
