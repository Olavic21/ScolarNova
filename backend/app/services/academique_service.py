from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.academique import Affectation, AnneeAcademique, Inscription, Matiere, UniteEnseignement
from app.models.personnes import Enseignant, Etudiant
from app.models.referentiel import Niveau
from app.services.common import get_or_404, save
from app.services.errors import ConflictError


# ----- Années -----

def create_annee(db: Session, code: str) -> AnneeAcademique:
    return save(db, AnneeAcademique(code=code), f"L'année {code} existe déjà")


def list_annees(db: Session) -> list[AnneeAcademique]:
    return list(db.scalars(select(AnneeAcademique).order_by(AnneeAcademique.code)).all())


# ----- UE et matières -----

def create_ue(db: Session, niveau_id: int, code: str, libelle: str, credits: int | None) -> UniteEnseignement:
    get_or_404(db, Niveau, niveau_id, "Niveau")
    ue = UniteEnseignement(niveau_id=niveau_id, code=code, libelle=libelle, credits=credits)
    return save(db, ue, f"L'UE {code} existe déjà pour ce niveau")


def list_ues(db: Session) -> list[UniteEnseignement]:
    return list(db.scalars(select(UniteEnseignement).order_by(UniteEnseignement.code)).all())


def create_matiere(db: Session, ue_id: int, code: str, libelle: str) -> Matiere:
    get_or_404(db, UniteEnseignement, ue_id, "Unité d'enseignement")
    return save(db, Matiere(ue_id=ue_id, code=code, libelle=libelle),
                f"La matière {code} existe déjà dans cette UE")


# ----- Inscriptions -----

def create_inscription(db: Session, etudiant_id: int, niveau_id: int, annee_id: int) -> Inscription:
    etudiant = get_or_404(db, Etudiant, etudiant_id, "Étudiant")
    get_or_404(db, Niveau, niveau_id, "Niveau")
    get_or_404(db, AnneeAcademique, annee_id, "Année académique")
    if not etudiant.actif:
        raise ConflictError("Un étudiant désactivé ne peut pas être inscrit (RG-13)")
    inscription = Inscription(etudiant_id=etudiant_id, niveau_id=niveau_id,
                              annee_id=annee_id, statut="active")
    return save(db, inscription, "L'étudiant est déjà inscrit pour cette année (RG-01)")


def list_inscriptions(db: Session) -> list[Inscription]:
    return list(db.scalars(select(Inscription).order_by(Inscription.annee_id, Inscription.etudiant_id)).all())


# ----- Affectations -----

def create_affectation(db: Session, enseignant_id: int, ue_id: int, annee_id: int) -> Affectation:
    enseignant = get_or_404(db, Enseignant, enseignant_id, "Enseignant")
    get_or_404(db, UniteEnseignement, ue_id, "Unité d'enseignement")
    get_or_404(db, AnneeAcademique, annee_id, "Année académique")
    if not enseignant.actif:
        raise ConflictError("Un enseignant désactivé ne peut pas être affecté (RG-13)")
    affectation = Affectation(enseignant_id=enseignant_id, ue_id=ue_id, annee_id=annee_id)
    return save(db, affectation, "Cet enseignant est déjà affecté à cette UE pour cette année")


def list_affectations(db: Session) -> list[Affectation]:
    return list(db.scalars(select(Affectation).order_by(Affectation.annee_id, Affectation.ue_id)).all())