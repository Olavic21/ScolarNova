from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.academique import Inscription, Matiere
from app.models.personnes import Etudiant
from app.models.user import Role, User
from app.schemas.academique import (
    AffectationCreate, AffectationRead, AnneeCreate, AnneeRead,
    InscriptionCreate, InscriptionRead, MatiereCreate, MatiereRead, UeCreate, UeRead,
)
from app.services import academique_service as service
from app.services import audit_service
from app.services.errors import ForbiddenError, NotFoundError

router = APIRouter(prefix="/api", tags=["académique"])

staff = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE))
any_user = Depends(get_current_user)


def _audit(db: Session, user: User, action: str, ressource: str, ressource_id: int, details=None):
    audit_service.enregistrer(db, user, action, ressource, ressource_id, details)
    db.commit()


@router.post("/annees", response_model=AnneeRead, status_code=status.HTTP_201_CREATED)
def create_annee(payload: AnneeCreate, db: Session = Depends(get_db), _user: User = staff):
    return service.create_annee(db, payload.code)


@router.get("/annees", response_model=list[AnneeRead])
def list_annees(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_annees(db)


@router.post("/ues", response_model=UeRead, status_code=status.HTTP_201_CREATED)
def create_ue(payload: UeCreate, db: Session = Depends(get_db), user: User = staff):
    ue = service.create_ue(db, payload.niveau_id, payload.code, payload.libelle, payload.credits,
                           payload.coefficient)
    _audit(db, user, "creation_ue", "unite_enseignement", ue.id, {"code": ue.code})
    return ue


@router.get("/ues", response_model=list[UeRead])
def list_ues(db: Session = Depends(get_db), _user: User = any_user):
    return service.list_ues(db)


@router.post("/matieres", response_model=MatiereRead, status_code=status.HTTP_201_CREATED)
def create_matiere(payload: MatiereCreate, db: Session = Depends(get_db), user: User = staff):
    matiere = service.create_matiere(db, payload.ue_id, payload.code, payload.libelle)
    _audit(db, user, "creation_matiere", "matiere", matiere.id, {"code": matiere.code})
    return matiere


@router.get("/matieres", response_model=list[MatiereRead])
def list_matieres(db: Session = Depends(get_db), _user: User = any_user):
    return list(db.scalars(select(Matiere).order_by(Matiere.code)).all())


@router.post("/inscriptions", response_model=InscriptionRead, status_code=status.HTTP_201_CREATED)
def create_inscription(payload: InscriptionCreate, db: Session = Depends(get_db), user: User = staff):
    inscription = service.create_inscription(db, payload.etudiant_id, payload.niveau_id, payload.annee_id)
    _audit(db, user, "inscription", "inscription", inscription.id,
           {"etudiant_id": payload.etudiant_id, "annee_id": payload.annee_id})
    return inscription


@router.get("/inscriptions", response_model=list[InscriptionRead])
def list_inscriptions(db: Session = Depends(get_db), _user: User = staff):
    return service.list_inscriptions(db)


@router.get("/inscriptions/mes-inscriptions", response_model=list[InscriptionRead])
def list_mes_inscriptions(db: Session = Depends(get_db), user: User = any_user):
    """RG-11 : l'étudiant ne consulte que son propre parcours d'inscription."""
    etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
    if etudiant is None:
        if user.role == Role.ETUDIANT.value:
            raise NotFoundError("Fiche étudiant introuvable pour ce compte")
        return []
    return list(db.scalars(
        select(Inscription).where(Inscription.etudiant_id == etudiant.id).order_by(Inscription.annee_id)
    ).all())


@router.get("/etudiants/{etudiant_id}/inscriptions", response_model=list[InscriptionRead])
def list_inscriptions_etudiant(etudiant_id: int, db: Session = Depends(get_db), user: User = any_user):
    """Inscriptions d'un étudiant : staff ou propriétaire uniquement (RG-11)."""
    if user.role not in {Role.ADMINISTRATEUR.value, Role.SCOLARITE.value}:
        etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
        if etudiant is None or etudiant.id != etudiant_id:
            raise ForbiddenError("Accès refusé pour ce parcours")
    return list(db.scalars(
        select(Inscription).where(Inscription.etudiant_id == etudiant_id).order_by(Inscription.annee_id)
    ).all())


@router.post("/affectations", response_model=AffectationRead, status_code=status.HTTP_201_CREATED)
def create_affectation(payload: AffectationCreate, db: Session = Depends(get_db), user: User = staff):
    affectation = service.create_affectation(db, payload.enseignant_id, payload.ue_id, payload.annee_id)
    _audit(db, user, "affectation", "affectation", affectation.id,
           {"enseignant_id": payload.enseignant_id, "ue_id": payload.ue_id})
    return affectation


@router.get("/affectations", response_model=list[AffectationRead])
def list_affectations(db: Session = Depends(get_db), _user: User = staff):
    return service.list_affectations(db)


@router.post("/reinscriptions", response_model=InscriptionRead, status_code=status.HTTP_201_CREATED)
def create_reinscription(payload: InscriptionCreate, db: Session = Depends(get_db), user: User = staff):
    inscription = service.reinscrire(db, payload.etudiant_id, payload.niveau_id, payload.annee_id)
    _audit(db, user, "reinscription", "inscription", inscription.id,
           {"etudiant_id": payload.etudiant_id, "annee_id": payload.annee_id})
    return inscription
