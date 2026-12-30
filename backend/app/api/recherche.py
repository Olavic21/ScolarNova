"""Recherche globale, strictement limitée au périmètre du rôle connecté (RG-11)."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.academique import Affectation, Inscription, UniteEnseignement
from app.models.documents import DocumentEmis
from app.models.notes import Note
from app.models.personnes import Enseignant, Etudiant
from app.models.user import Role, User

router = APIRouter(prefix="/api/recherche", tags=["recherche globale"])


@router.get("")
def rechercher(
    q: str = Query(..., min_length=2, max_length=100),
    limit: int = Query(10, ge=1, le=30),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    like = f"%{q.strip()}%"
    staff = user.role in (Role.ADMINISTRATEUR.value, Role.SCOLARITE.value)
    resultats: list[dict] = []

    if staff:
        etudiants = db.scalars(
            select(Etudiant).where(
                or_(Etudiant.nom.ilike(like), Etudiant.prenom.ilike(like), Etudiant.matricule.ilike(like))
            ).limit(limit)
        ).all()
        resultats += [
            {"type": "etudiant", "id": e.id, "label": f"{e.prenom} {e.nom}", "detail": e.matricule,
             "href": "/scolarite/dossiers"}
            for e in etudiants
        ]
        enseignants = db.scalars(
            select(Enseignant).where(
                or_(Enseignant.nom.ilike(like), Enseignant.prenom.ilike(like), Enseignant.matricule.ilike(like))
            ).limit(limit)
        ).all()
        resultats += [
            {"type": "enseignant", "id": e.id, "label": f"{e.prenom} {e.nom}", "detail": e.matricule,
             "href": "/administrateur/enseignants"}
            for e in enseignants
        ]
        docs = db.scalars(
            select(DocumentEmis).where(DocumentEmis.numero.ilike(like)).limit(limit)
        ).all()
        resultats += [
            {"type": "document", "id": d.id, "label": d.numero, "detail": d.type,
             "href": "/scolarite/documents"}
            for d in docs
        ]
        ues = db.scalars(
            select(UniteEnseignement).where(
                or_(UniteEnseignement.code.ilike(like), UniteEnseignement.libelle.ilike(like))
            ).limit(limit)
        ).all()
        resultats += [
            {"type": "ue", "id": u.id, "label": f"{u.code} — {u.libelle}", "detail": "Unité d'enseignement",
             "href": "/administrateur/ue"}
            for u in ues
        ]
        if q.strip().isdigit():
            inscriptions = db.scalars(
                select(Inscription).where(Inscription.id == int(q.strip())).limit(limit)
            ).all()
            resultats += [
                {"type": "inscription", "id": i.id, "label": f"Inscription #{i.id}",
                 "detail": f"étudiant {i.etudiant_id}", "href": "/scolarite/inscriptions"}
                for i in inscriptions
            ]

    elif user.role == Role.ENSEIGNANT.value:
        fiche = db.scalar(select(Enseignant).where(Enseignant.utilisateur_id == user.id))
        if fiche:
            ues = db.scalars(
                select(UniteEnseignement)
                .join(Affectation, Affectation.ue_id == UniteEnseignement.id)
                .where(
                    Affectation.enseignant_id == fiche.id,
                    or_(UniteEnseignement.code.ilike(like), UniteEnseignement.libelle.ilike(like)),
                ).limit(limit)
            ).all()
            resultats += [
                {"type": "ue", "id": u.id, "label": f"{u.code} — {u.libelle}", "detail": "Mes UE",
                 "href": "/enseignant/saisie-notes"}
                for u in ues
            ]

    elif user.role == Role.ETUDIANT.value:
        fiche = db.scalar(select(Etudiant).where(Etudiant.utilisateur_id == user.id))
        if fiche:
            docs = db.scalars(
                select(DocumentEmis).where(
                    DocumentEmis.etudiant_id == fiche.id, DocumentEmis.numero.ilike(like)
                ).limit(limit)
            ).all()
            resultats += [
                {"type": "document", "id": d.id, "label": d.numero, "detail": d.type,
                 "href": "/etudiant/documents"}
                for d in docs
            ]
            ues = db.scalars(
                select(UniteEnseignement)
                .join(Note, Note.ue_id == UniteEnseignement.id)
                .join(Inscription, Inscription.id == Note.inscription_id)
                .where(
                    Inscription.etudiant_id == fiche.id,
                    Note.statut.in_(["publiee", "verrouillee"]),
                    or_(UniteEnseignement.code.ilike(like), UniteEnseignement.libelle.ilike(like)),
                ).limit(limit)
            ).all()
            resultats += [
                {"type": "ue", "id": u.id, "label": f"{u.code} — {u.libelle}", "detail": "Mes notes",
                 "href": "/etudiant/notes"}
                for u in ues
            ]

    return {"query": q, "total": len(resultats), "items": resultats[:limit]}
