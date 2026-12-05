from datetime import date

import pytest

from app.models.user import Role
from app.services import documents_service as service

PWD = "secret-123"


def login(client, username: str) -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": PWD}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def dossier(client, make_user):
    """Un étudiant inscrit en ITT1 (UE1 : 6 crédits, UE2 : 4 crédits), relié à son compte."""
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("scol1", PWD, Role.SCOLARITE)
    etud_user = make_user("etud1", PWD, Role.ETUDIANT)
    make_user("etud2", PWD, Role.ETUDIANT)
    admin = login(client, "admin1")
    scol = login(client, "scol1")

    cycle = client.post("/api/referentiel/cycles", json={"code": "LICENCE", "libelle": "Licence"},
                        headers=admin).json()["id"]
    cursus = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"},
                         headers=admin).json()["id"]
    niveau = client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT1", "libelle": "ITT1"},
                         headers=admin).json()["id"]
    annee = client.post("/api/annees", json={"code": "2026-2027"}, headers=scol).json()["id"]
    ue1 = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE1", "libelle": "Algorithmique", "credits": 6},
                      headers=scol).json()["id"]
    ue2 = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE2", "libelle": "Réseaux", "credits": 4},
                      headers=scol).json()["id"]

    etudiant = client.post("/api/etudiants", json={"matricule": "TEST001", "nom": "Exemple", "prenom": "Test"},
                           headers=scol).json()["id"]
    client.put(f"/api/etudiants/{etudiant}/compte", json={"utilisateur_id": etud_user.id}, headers=scol)
    inscription = client.post("/api/inscriptions",
                              json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee},
                              headers=scol).json()["id"]

    return {
        "scol": scol,
        "etud": login(client, "etud1"),
        "autre": login(client, "etud2"),
        "etudiant": etudiant,
        "annee": annee,
        "inscription": inscription,
        "ue1": ue1,
        "ue2": ue2,
    }


def publier(client, scol, inscription: int, ue: int, valeur: float):
    note = client.post("/api/notes", json={"inscription_id": inscription, "ue_id": ue, "valeur": valeur},
                       headers=scol).json()["id"]
    client.post(f"/api/notes/{note}/publier", headers=scol)


def emettre(client, headers, dossier, route: str):
    return client.post(f"/api/documents/{route}",
                       json={"etudiant_id": dossier["etudiant"], "annee_id": dossier["annee"]},
                       headers=headers)


def test_certificate_gets_number_and_issue_date(client, dossier):
    response = emettre(client, dossier["scol"], dossier, "certificat-scolarite")

    assert response.status_code == 201
    assert response.json()["numero"].endswith("/0001/SCN/SCO")
    assert response.json()["date_emission"] == date.today().isoformat()


def test_numbers_increase_within_a_type(client, dossier):
    emettre(client, dossier["scol"], dossier, "certificat-scolarite")

    second = emettre(client, dossier["scol"], dossier, "certificat-scolarite")

    assert second.json()["numero"].endswith("/0002/SCN/SCO")


def test_transcript_refused_while_a_note_is_unpublished(client, dossier):
    publier(client, dossier["scol"], dossier["inscription"], dossier["ue1"], 14)  # UE2 reste sans note

    response = emettre(client, dossier["scol"], dossier, "releve-notes")

    assert response.status_code == 409


def test_transcript_computes_credits_and_average(client, dossier, db):
    publier(client, dossier["scol"], dossier["inscription"], dossier["ue1"], 14)
    publier(client, dossier["scol"], dossier["inscription"], dossier["ue2"], 8)

    donnees = service.donnees_releve(db, dossier["etudiant"], dossier["annee"])

    assert donnees["credits_total"] == 10
    assert donnees["credits_valides"] == 6  # seule UE1 atteint 10
    assert donnees["moyenne"] == 11.6       # (14 x 6 + 8 x 4) / 10


def test_student_downloads_own_pdf(client, dossier):
    document = emettre(client, dossier["scol"], dossier, "certificat-scolarite").json()

    response = client.get(f"/api/documents/{document['id']}/pdf", headers=dossier["etud"])

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert response.content.startswith(b"%PDF")


def test_student_cannot_download_another_students_pdf(client, dossier):
    document = emettre(client, dossier["scol"], dossier, "certificat-scolarite").json()

    response = client.get(f"/api/documents/{document['id']}/pdf", headers=dossier["autre"])

    assert response.status_code == 403