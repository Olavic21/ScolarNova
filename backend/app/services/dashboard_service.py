"""Statistiques réelles provenant de PostgreSQL (aucune donnée simulée)."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.academique import (
    Affectation, AnneeAcademique, Inscription, Matiere, UniteEnseignement,
)
from app.models.audit import JournalOperation
from app.models.documents import DocumentEmis
from app.models.edt import Creneau
from app.models.notes import Note
from app.models.notification import Notification
from app.models.personnel import PersonnelAdministratif
from app.models.personnes import Enseignant, Etudiant
from app.models.referentiel import Cursus, Cycle, Filiere, Niveau
from app.models.user import Role, User


def _count(db: Session, stmt) -> int:
    return db.scalar(select(func.count()).select_from(stmt.subquery())) or 0


def stats_administrateur(db: Session, user: User) -> dict:
    etudiants_actifs = _count(db, select(Etudiant.id).where(Etudiant.actif.is_(True)))
    enseignants_actifs = _count(db, select(Enseignant.id).where(Enseignant.actif.is_(True)))
    personnel_actif = _count(db, select(PersonnelAdministratif.id).where(PersonnelAdministratif.actif.is_(True)))
    inscriptions_actives = _count(db, select(Inscription.id).where(Inscription.statut == "active"))

    # Répartition par niveau / cycle / cursus (à partir des inscriptions actives)
    par_niveau = [
        {"code": code, "libelle": libelle, "total": total}
        for code, libelle, total in db.execute(
            select(Niveau.code, Niveau.libelle, func.count(Inscription.id))
            .join(Inscription, Inscription.niveau_id == Niveau.id)
            .where(Inscription.statut == "active")
            .group_by(Niveau.id)
            .order_by(Niveau.code)
        ).all()
    ]
    par_cursus = [
        {"code": code, "libelle": libelle, "total": total}
        for code, libelle, total in db.execute(
            select(Cursus.code, Cursus.libelle, func.count(Inscription.id))
            .join(Niveau, Niveau.cursus_id == Cursus.id)
            .join(Inscription, Inscription.niveau_id == Niveau.id)
            .where(Inscription.statut == "active")
            .group_by(Cursus.id)
            .order_by(Cursus.code)
        ).all()
    ]
    par_cycle = [
        {"code": code, "libelle": libelle, "total": total}
        for code, libelle, total in db.execute(
            select(Cycle.code, Cycle.libelle, func.count(Inscription.id))
            .join(Cursus, Cursus.cycle_id == Cycle.id)
            .join(Niveau, Niveau.cursus_id == Cursus.id)
            .join(Inscription, Inscription.niveau_id == Niveau.id)
            .where(Inscription.statut == "active")
            .group_by(Cycle.id)
            .order_by(Cycle.code)
        ).all()
    ]
    # Le schéma actuel ne porte pas inscription.filiere_id : la filière est déduite
    # du niveau de l'inscription. Source affichée explicitement à l'interface.
    par_filiere = [
        {"code": code, "libelle": libelle, "niveau": niveau_code, "total": total}
        for code, libelle, niveau_code, total in db.execute(
            select(Filiere.code, Filiere.libelle, Niveau.code, func.count(Inscription.id))
            .join(Niveau, Niveau.id == Filiere.niveau_id)
            .join(Inscription, Inscription.niveau_id == Niveau.id)
            .where(Inscription.statut == "active")
            .group_by(Filiere.id, Filiere.code, Filiere.libelle, Niveau.code)
            .order_by(Filiere.code)
        ).all()
    ]

    notes_par_statut = {
        statut: total
        for statut, total in db.execute(select(Note.statut, func.count(Note.id)).group_by(Note.statut)).all()
    }
    total_notes = sum(notes_par_statut.values())
    moyenne_publiee = db.scalar(
        select(func.avg(Note.valeur)).where(Note.statut.in_(["publiee", "verrouillee"]))
    )
    annee_active = db.scalar(select(AnneeAcademique).where(AnneeAcademique.actif.is_(True)).order_by(
        AnneeAcademique.code.desc()
    ))
    non_lues = _count(
        db, select(Notification.id).where(Notification.utilisateur_id == user.id, Notification.lue.is_(False))
    )

    activites = _activites_recentes(db, 10)
    notifications = _notifications_recentes(db, user, 5)

    return {
        "compteurs": {
            "etudiants": etudiants_actifs,
            "enseignants": enseignants_actifs,
            "personnel": personnel_actif,
            "utilisateurs": _count(db, select(User.id).where(User.actif.is_(True))),
            "inscriptions": inscriptions_actives,
            "ues": _count(db, select(UniteEnseignement.id).where(UniteEnseignement.actif.is_(True))),
            "matieres": _count(db, select(Matiere.id)),
            "notes": total_notes,
            "documents": _count(db, select(DocumentEmis.id)),
            "creneaux": _count(db, select(Creneau.id)),
            "notifications_non_lues": non_lues,
        },
        "repartition": {
            "par_filiere": par_filiere,
            "filiere_source": "Déduite du niveau d'inscription (inscription.filiere_id absent du schéma actuel)",
            "par_niveau": par_niveau,
            "par_cursus": par_cursus,
            "par_cycle": par_cycle,
        },
        "academique": {
            "annee_active": annee_active.code if annee_active else None,
            "notes_par_statut": notes_par_statut,
            "total_notes": total_notes,
            "taux_publication": round(
                (notes_par_statut.get("publiee", 0) + notes_par_statut.get("verrouillee", 0)) / total_notes * 100, 1
            ) if total_notes else 0.0,
            "moyenne_generale": round(float(moyenne_publiee), 2) if moyenne_publiee is not None else None,
            "affectations": _count(db, select(Affectation.id)),
        },
        "activites_recentes": activites,
        "notifications_recentes": notifications,
    }


def stats_scolarite(db: Session, user: User) -> dict:
    base = stats_administrateur(db, user)
    base["operations_scolarite"] = {
        "dossiers_en_attente": _count(db, select(Etudiant.id).where(Etudiant.utilisateur_id.is_(None))),
        "notes_brouillons": _count(db, select(Note.id).where(Note.statut == "brouillon")),
        "notes_publiees": _count(db, select(Note.id).where(Note.statut == "publiee")),
        "notes_verrouillees": _count(db, select(Note.id).where(Note.statut == "verrouillee")),
        "creneaux_non_publies": _count(db, select(Creneau.id).where(Creneau.publie.is_(False))),
    }
    return base


def stats_enseignant(db: Session, user: User) -> dict:
    enseignant = db.scalar(select(Enseignant).where(Enseignant.utilisateur_id == user.id))
    if enseignant is None:
        return _stats_vide(user)
    affectations = db.scalars(
        select(Affectation).where(Affectation.enseignant_id == enseignant.id)
    ).all()
    ue_ids = [a.ue_id for a in affectations]
    annee_ids = [a.annee_id for a in affectations]
    notes = db.scalars(
        select(Note).join(Inscription, Inscription.id == Note.inscription_id)
        .where(Note.ue_id.in_(ue_ids), Inscription.annee_id.in_(annee_ids))
    ).all() if ue_ids and annee_ids else []
    etudiants = _count(
        db,
        select(Inscription.etudiant_id).distinct()
        .where(Inscription.niveau_id.in_(
            select(UniteEnseignement.niveau_id).where(UniteEnseignement.id.in_(ue_ids))
        ), Inscription.annee_id.in_(annee_ids))
    ) if ue_ids and annee_ids else 0
    creneaux = _count(db, select(Creneau.id).where(
        Creneau.enseignant_id == enseignant.id, Creneau.publie.is_(True)
    ))
    return {
        "compteurs": {
            "ues": len(set(ue_ids)),
            "etudiants": etudiants,
            "notes_saisies": len(notes),
            "notes_brouillons": sum(1 for n in notes if n.statut == "brouillon"),
            "notes_publiees": sum(1 for n in notes if n.statut in ("publiee", "verrouillee")),
            "creneaux_publies": creneaux,
            "notifications_non_lues": _count(
                db, select(Notification.id).where(Notification.utilisateur_id == user.id, Notification.lue.is_(False))
            ),
        },
        "activites_recentes": _activites_recentes(db, 5, utilisateur_id=user.id),
        "notifications_recentes": _notifications_recentes(db, user, 5),
    }


def stats_etudiant(db: Session, user: User) -> dict:
    etudiant = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
    if etudiant is None:
        return _stats_vide(user)
    inscriptions = db.scalars(
        select(Inscription).where(Inscription.etudiant_id == etudiant.id)
    ).all()
    inscription_ids = [i.id for i in inscriptions]
    notes = db.scalars(
        select(Note).where(Note.inscription_id.in_(inscription_ids), Note.statut.in_(["publiee", "verrouillee"]))
    ).all() if inscription_ids else []
    valeur_moyenne = sum(float(n.valeur) for n in notes) / len(notes) if notes else None
    documents = _count(db, select(DocumentEmis.id).where(DocumentEmis.etudiant_id == etudiant.id))
    return {
        "compteurs": {
            "inscriptions": len(inscriptions),
            "notes_publiees": len(notes),
            "moyenne": round(valeur_moyenne, 2) if valeur_moyenne is not None else None,
            "documents": documents,
            "creneaux": _count(db, select(Creneau.id).where(
                Creneau.annee_id.in_([i.annee_id for i in inscriptions]), Creneau.publie.is_(True)
            )) if inscriptions else 0,
            "notifications_non_lues": _count(
                db, select(Notification.id).where(Notification.utilisateur_id == user.id, Notification.lue.is_(False))
            ),
        },
        "notifications_recentes": _notifications_recentes(db, user, 5),
    }


def _stats_vide(user: User) -> dict:
    return {
        "compteurs": {
            "notifications_non_lues": 0,
        },
        "notifications_recentes": [],
    }


def _activites_recentes(db: Session, limite: int, utilisateur_id: int | None = None) -> list[dict]:
    stmt = select(JournalOperation, User.username).outerjoin(User, User.id == JournalOperation.utilisateur_id)
    if utilisateur_id is not None:
        stmt = stmt.where(JournalOperation.utilisateur_id == utilisateur_id)
    lignes = db.execute(stmt.order_by(JournalOperation.id.desc()).limit(limite)).all()
    return [
        {
            "id": j.id,
            "action": j.action,
            "ressource": j.ressource,
            "ressource_id": j.ressource_id,
            "auteur": username or "système",
            "cree_le": j.cree_le.isoformat() if j.cree_le else None,
        }
        for j, username in lignes
    ]


def _notifications_recentes(db: Session, user: User, limite: int) -> list[dict]:
    lignes = db.scalars(
        select(Notification).where(Notification.utilisateur_id == user.id)
        .order_by(Notification.id.desc()).limit(limite)
    ).all()
    return [
        {
            "id": n.id,
            "titre": n.titre,
            "message": n.message,
            "categorie": n.categorie,
            "lue": n.lue,
            "cree_le": n.cree_le.isoformat() if n.cree_le else None,
        }
        for n in lignes
    ]


def get_stats(db: Session, user: User) -> dict:
    if user.role in (Role.ADMINISTRATEUR.value, Role.SCOLARITE.value):
        return stats_scolarite(db, user) if user.role == Role.SCOLARITE.value else stats_administrateur(db, user)
    if user.role == Role.ADMINISTRATIF.value:
        personnel = db.scalar(select(PersonnelAdministratif).where(PersonnelAdministratif.utilisateur_id == user.id))
        return {
            "compteurs": {
                "dossiers": _count(db, select(Etudiant.id).where(Etudiant.actif.is_(True))),
                "inscriptions": _count(db, select(Inscription.id).where(Inscription.statut == "active")),
                "documents": _count(db, select(DocumentEmis.id)),
                "notifications_non_lues": _count(
                    db, select(Notification.id).where(Notification.utilisateur_id == user.id, Notification.lue.is_(False))
                ),
            },
            "administratif": {
                "fiche": personnel.nom + " " + personnel.prenom if personnel else None,
            },
            "activites_recentes": _activites_recentes(db, 5),
            "notifications_recentes": _notifications_recentes(db, user, 5),
        }
    if user.role == Role.ENSEIGNANT.value:
        return stats_enseignant(db, user)
    return stats_etudiant(db, user)
