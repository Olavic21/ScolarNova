"""Fiche personnelle de l'utilisateur authentifié (RG-11)."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.personnel import PersonnelAdministratif
from app.models.personnes import Enseignant, Etudiant
from app.models.user import Role, User
from app.services.errors import NotFoundError

router = APIRouter(prefix="/api/profil", tags=["profil"])


@router.get("")
def mon_profil(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    model = {
        Role.ETUDIANT.value: Etudiant,
        Role.ENSEIGNANT.value: Enseignant,
        Role.ADMINISTRATIF.value: PersonnelAdministratif,
    }.get(user.role)
    if model is None:
        return {"utilisateur": {"id": user.id, "username": user.username, "role": user.role}, "fiche": None}
    fiche = db.scalar(select(model).where(model.utilisateur_id == user.id))
    if fiche is None:
        raise NotFoundError("Aucune fiche liée à votre compte")
    fiche_data = {
        "id": fiche.id,
        "matricule": fiche.matricule,
        "nom": fiche.nom,
        "prenom": fiche.prenom,
        "email": fiche.email,
        "actif": fiche.actif,
    }
    if isinstance(fiche, Etudiant):
        fiche_data.update({
            "date_naissance": fiche.date_naissance,
            "lieu_naissance": fiche.lieu_naissance,
            "nom_pere": fiche.nom_pere,
            "nom_mere": fiche.nom_mere,
            "promotion": fiche.promotion,
            "specialite_id": fiche.specialite_id,
            "sexe": fiche.sexe,
            "telephone": fiche.telephone,
            "adresse": fiche.adresse,
        })
    return {
        "utilisateur": {"id": user.id, "username": user.username, "role": user.role},
        "fiche": fiche_data,
    }
