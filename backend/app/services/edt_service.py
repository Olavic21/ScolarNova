from datetime import date, time

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.academique import Affectation, AnneeAcademique, Inscription, UniteEnseignement
from app.models.edt import Creneau
from app.models.personnes import Enseignant, Etudiant
from app.models.user import Role, User
from app.services.common import get_or_404, save
from app.services.errors import ConflictError


def _enseignant_affecte(db: Session, enseignant_id: int, ue_id: int, annee_id: int) -> bool:
    affectation = db.scalar(
        select(Affectation).where(
            Affectation.enseignant_id == enseignant_id,
            Affectation.ue_id == ue_id,
            Affectation.annee_id == annee_id,
        )
    )
    return affectation is not None


def _verifier_conflits(db: Session, enseignant_id: int, salle: str, groupe: str,
                       annee_id: int, jour: date, debut: time, fin: time) -> None:
    """Contrôle les créneaux qui se chevauchent (RG-09, RG-10 et conflit de groupe)."""
    chevauchants = db.scalars(
        select(Creneau).where(
            Creneau.annee_id == annee_id,
            Creneau.jour == jour,
            Creneau.debut < fin,
            Creneau.fin > debut,
        )
    ).all()
    for autre in chevauchants:
        if autre.enseignant_id == enseignant_id:
            raise ConflictError("Conflit d'enseignant : il a déjà un créneau sur cette plage (RG-09)")
        if autre.salle == salle:
            raise ConflictError("Conflit de salle : la salle est déjà occupée sur cette plage (RG-10)")
        if autre.groupe == groupe:
            raise ConflictError("Conflit de groupe : le groupe a déjà un cours sur cette plage")


def create_creneau(db: Session, ue_id: int, enseignant_id: int, annee_id: int, groupe: str,
                   salle: str, jour: date, debut: time, fin: time) -> Creneau:
    get_or_404(db, UniteEnseignement, ue_id, "Unité d'enseignement")
    get_or_404(db, Enseignant, enseignant_id, "Enseignant")
    get_or_404(db, AnneeAcademique, annee_id, "Année académique")

    if not _enseignant_affecte(db, enseignant_id, ue_id, annee_id):
        raise ConflictError("L'enseignant n'est pas affecté à cette UE pour cette année")

    _verifier_conflits(db, enseignant_id, salle, groupe, annee_id, jour, debut, fin)

    creneau = Creneau(ue_id=ue_id, enseignant_id=enseignant_id, annee_id=annee_id, groupe=groupe,
                      salle=salle, jour=jour, debut=debut, fin=fin, publie=False)
    return save(db, creneau, "Ce créneau existe déjà")


def publier_creneau(db: Session, creneau_id: int) -> Creneau:
    creneau = get_or_404(db, Creneau, creneau_id, "Créneau")
    if creneau.publie:
        raise ConflictError("Ce créneau est déjà publié")
    creneau.publie = True
    db.commit()
    db.refresh(creneau)
    return creneau


def list_creneaux(db: Session) -> list[Creneau]:
    return list(db.scalars(select(Creneau).order_by(Creneau.jour, Creneau.debut)).all())


def list_mes_creneaux(db: Session, user: User) -> list[Creneau]:
    """FON-14 : un enseignant voit ses créneaux publiés ; un étudiant, ceux de son niveau publiés."""
    if user.role == Role.ENSEIGNANT.value:
        enseignant = db.scalar(select(Enseignant).where(Enseignant.utilisateur_id == user.id))
        if enseignant is None:
            return []
        stmt = select(Creneau).where(Creneau.enseignant_id == enseignant.id, Creneau.publie.is_(True))
        return list(db.scalars(stmt.order_by(Creneau.jour, Creneau.debut)).all())

    etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
    if etudiant is None:
        return []
    resultats: list[Creneau] = []
    inscriptions = db.scalars(select(Inscription).where(Inscription.etudiant_id == etudiant.id)).all()
    for inscription in inscriptions:
        ue_du_niveau = select(UniteEnseignement.id).where(UniteEnseignement.niveau_id == inscription.niveau_id)
        stmt = select(Creneau).where(
            Creneau.annee_id == inscription.annee_id,
            Creneau.publie.is_(True),
            Creneau.ue_id.in_(ue_du_niveau),
        )
        resultats.extend(db.scalars(stmt).all())
    return sorted(resultats, key=lambda c: (c.jour, c.debut))