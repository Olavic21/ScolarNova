from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.academique import Affectation, AnneeAcademique, Inscription, Matiere, UniteEnseignement
from app.models.personnes import Enseignant, Etudiant
from app.models.referentiel import Niveau
from app.services.common import get_or_404, save
from app.services.errors import ConflictError
from app.services.notifications_service import notifier_etudiant

# ----- Années -----

def create_annee(db: Session, code: str) -> AnneeAcademique:
    return save(db, AnneeAcademique(code=code), f"L'année {code} existe déjà")


def list_annees(db: Session) -> list[AnneeAcademique]:
    return list(db.scalars(select(AnneeAcademique).order_by(AnneeAcademique.code)).all())


# ----- UE et matières -----

def create_ue(db: Session, niveau_id: int, code: str, libelle: str, credits: int | None,
              coefficient: float = 1.0) -> UniteEnseignement:
    get_or_404(db, Niveau, niveau_id, "Niveau")
    ue = UniteEnseignement(niveau_id=niveau_id, code=code, libelle=libelle, credits=credits,
                           coefficient=coefficient)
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
def _annee_precedente(code: str) -> str:
    """« 2026-2027 » devient « 2025-2026 »."""
    try:
        debut, fin = code.split("-")
        return f"{int(debut) - 1}-{int(fin) - 1}"
    except ValueError:
        raise ConflictError("Format d'année attendu : AAAA-AAAA")


def reinscrire(db: Session, etudiant_id: int, niveau_id: int, annee_id: int) -> Inscription:
    """FON-08 : réinscription pour l'année suivante. Cadre minimal, voir « Points à valider »."""
    etudiant = get_or_404(db, Etudiant, etudiant_id, "Étudiant")
    annee = get_or_404(db, AnneeAcademique, annee_id, "Année académique")
    nouveau_niveau = get_or_404(db, Niveau, niveau_id, "Niveau")
    if not etudiant.actif:
        raise ConflictError("Un étudiant désactivé ne peut pas être réinscrit (RG-13)")

    # L'étudiant doit avoir été inscrit l'année précédente
    annee_prec = db.scalar(select(AnneeAcademique).where(AnneeAcademique.code == _annee_precedente(annee.code)))
    if annee_prec is None:
        raise ConflictError("Année précédente introuvable : la réinscription est impossible")
    ancienne = db.scalar(
        select(Inscription).where(Inscription.etudiant_id == etudiant_id, Inscription.annee_id == annee_prec.id)
    )
    if ancienne is None:
        raise ConflictError("Aucune inscription l'année précédente : une inscription normale est nécessaire")

    # Le nouveau niveau doit être dans le même cursus, et différent de l'ancien
    ancien_niveau = get_or_404(db, Niveau, ancienne.niveau_id, "Niveau")
    if nouveau_niveau.cursus_id != ancien_niveau.cursus_id:
        raise ConflictError("Le niveau de réinscription doit appartenir au même cursus")
    if nouveau_niveau.id == ancien_niveau.id:
        raise ConflictError("Le niveau de réinscription doit être différent du niveau précédent")

    inscription = Inscription(etudiant_id=etudiant_id, niveau_id=niveau_id, annee_id=annee_id, statut="active")
    notifier_etudiant(db, etudiant_id, "Réinscription enregistrée",
                      f"Votre réinscription pour l'année {annee.code} est enregistrée.",
                      categorie="inscriptions")
    return save(db, inscription, "L'étudiant est déjà inscrit pour cette année (RG-01)")