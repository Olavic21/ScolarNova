from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.models.referentiel import Cursus, Cycle, Filiere, Niveau, Specialite
from app.services.errors import ConflictError, NotFoundError


def _save(db: Session, obj, conflict_message: str):
    """Enregistre l'objet ; transforme une violation d'unicité en ConflictError."""
    db.add(obj)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ConflictError(conflict_message)
    db.refresh(obj)
    return obj


def _get_or_404(db: Session, model, obj_id: int, label: str):
    obj = db.get(model, obj_id)
    if obj is None:
        raise NotFoundError(f"{label} introuvable")
    return obj


def create_cycle(db: Session, code: str, libelle: str) -> Cycle:
    return _save(db, Cycle(code=code, libelle=libelle), f"Le cycle {code} existe déjà")


def create_cursus(db: Session, cycle_id: int, code: str, libelle: str) -> Cursus:
    _get_or_404(db, Cycle, cycle_id, "Cycle")
    return _save(db, Cursus(cycle_id=cycle_id, code=code, libelle=libelle),
                 f"Le cursus {code} existe déjà dans ce cycle")


def create_niveau(db: Session, cursus_id: int, code: str, libelle: str) -> Niveau:
    _get_or_404(db, Cursus, cursus_id, "Cursus")
    return _save(db, Niveau(cursus_id=cursus_id, code=code, libelle=libelle),
                 f"Le niveau {code} existe déjà dans ce cursus")


def create_filiere(db: Session, niveau_id: int, code: str, libelle: str) -> Filiere:
    _get_or_404(db, Niveau, niveau_id, "Niveau")
    return _save(db, Filiere(niveau_id=niveau_id, code=code, libelle=libelle),
                 f"La filière {code} existe déjà")


def create_specialite(db: Session, cursus_id: int, code: str, libelle: str) -> Specialite:
    _get_or_404(db, Cursus, cursus_id, "Cursus")
    return _save(db, Specialite(cursus_id=cursus_id, code=code, libelle=libelle),
                 f"La spécialité {code} existe déjà dans ce cursus")


def list_all(db: Session, model) -> list:
    return list(db.scalars(select(model).order_by(model.code)).all())


def get_tree(db: Session) -> list[Cycle]:
    stmt = (
        select(Cycle)
        .options(
            selectinload(Cycle.cursus).selectinload(Cursus.niveaux).selectinload(Niveau.filieres),
            selectinload(Cycle.cursus).selectinload(Cursus.specialites),
        )
        .order_by(Cycle.code)
    )
    return list(db.scalars(stmt).all())