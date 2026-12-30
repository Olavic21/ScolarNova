import json

from sqlalchemy import func, select
from sqlalchemy.orm import sessionmaker

from scripts import import_sigis_dataset


def _write_json(root, relative, value):
    path = root / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")


def test_dataset_import_is_safe_and_idempotent(client, db, make_user, tmp_path, monkeypatch):
    for relative in (
        "01_INSTITUTION/institution.json",
        "02_ACADEMIC/cycles.json",
        "02_ACADEMIC/filieres.json",
        "02_ACADEMIC/niveaux.json",
        "02_ACADEMIC/annees_academiques.json",
        "02_ACADEMIC/semestres.json",
        "02_ACADEMIC/specialites.json",
        "02_ACADEMIC/unites_enseignement.json",
        "03_PERSONNEL/enseignants_demo.json",
        "03_PERSONNEL/enseignants_reels.json",
        "03_PERSONNEL/personnel_administratif_reel.json",
        "04_DOCUMENTS/actualites.json",
        "04_DOCUMENTS/documents_institutionnels.json",
        "05_DEMO_DATA/emplois_du_temps.json",
        "05_DEMO_DATA/etudiants.json",
        "05_DEMO_DATA/inscriptions.json",
        "05_DEMO_DATA/notes.json",
        "05_DEMO_DATA/notifications.json",
        "05_DEMO_DATA/resultats.json",
        "05_DEMO_DATA/salles.json",
        "05_DEMO_DATA/ue_demo.json",
        "06_SOURCES/sources.json",
    ):
        _write_json(tmp_path, relative, [] if not relative.endswith("institution.json") else {})

    _write_json(tmp_path, "02_ACADEMIC/cycles.json", [
        {"id": "CYC-TEST", "code": "TEST", "nom": "Cycle test", "niveau_confiance": "confirme"},
    ])
    _write_json(tmp_path, "02_ACADEMIC/annees_academiques.json", [
        {"id": "AY-TEST", "libelle": "2099-2100", "niveau_confiance": "confirme"},
    ])
    _write_json(tmp_path, "05_DEMO_DATA/etudiants.json", [
        {
            "id": "ETU-TEST",
            "matricule": "DEMO-TEST-001",
            "nom": "Test",
            "prenom": "Dataset",
            "email": "test@demo.sigis.invalid",
            "date_naissance": "2000-01-01",
            "lieu_naissance": "Ville fictive",
        },
    ])
    _write_json(tmp_path, "03_PERSONNEL/enseignants_demo.json", [
        {"id": "ENS-DEMO-99", "nom": "Dataset", "prenom": "Teacher", "email": "teacher@demo.sigis.invalid"},
    ])

    session_factory = sessionmaker(bind=db.get_bind(), expire_on_commit=False)
    monkeypatch.setattr(import_sigis_dataset, "SessionLocal", session_factory)

    first = import_sigis_dataset.import_dataset(tmp_path, apply=True)
    second = import_sigis_dataset.import_dataset(tmp_path, apply=True)

    assert first["imported"] == 5
    assert first["protected"]["accounts_created"] == 2
    assert second["imported"] == 0
    assert second["existing"] == 5

    from app.models.personnes import Enseignant, Etudiant
    from app.models.user import User
    assert db.scalar(select(func.count()).select_from(Etudiant)) == 1
    assert db.scalar(select(func.count()).select_from(Enseignant)) == 1
    assert db.scalar(select(func.count()).select_from(User)) == 2
