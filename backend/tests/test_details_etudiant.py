import pytest

from app.models.user import Role
from app.services import documents_service as service

PWD = "secret-123"

DETAILS = {
    "matricule": "TEST002",
    "nom": "Exemple",
    "prenom": "Test",
    "date_naissance": "2000-01-01",
    "lieu_naissance": "Lieu Exemple",
    "nom_pere": "Parent Exemple",
    "nom_mere": "Parent Exemple",
    "promotion": "2024-2027",
}


def login(client, username: str) -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": PWD}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scol(client, make_user):
    make_user("scol1", PWD, Role.SCOLARITE)
    return login(client, "scol1")


@pytest.fixture
def scene(client, make_user):
    """Un étudiant avec ses mentions, inscrit en ITT1 pour 2026-2027."""
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("scol1", PWD, Role.SCOLARITE)
    admin = login(client, "admin1")
    scol = login(client, "scol1")

    cycle = client.post("/api/referentiel/cycles", json={"code": "LICENCE", "libelle": "Licence"},
                        headers=admin).json()["id"]
    cursus = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"},
                         headers=admin).json()["id"]
    niveau = client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT1", "libelle": "ITT1"},
                         headers=admin).json()["id"]
    annee = client.post("/api/annees", json={"code": "2026-2027"}, headers=scol).json()["id"]
    etudiant = client.post("/api/etudiants", json=DETAILS, headers=scol).json()["id"]
    client.post("/api/inscriptions", json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee},
                headers=scol)
    return {"etudiant": etudiant, "annee": annee}


def test_civil_details_are_stored_and_returned(client, scol):
    created = client.post("/api/etudiants", json=DETAILS, headers=scol)

    assert created.status_code == 201
    body = client.get(f"/api/etudiants/{created.json()['id']}", headers=scol).json()
    assert body["date_naissance"] == "2000-01-01"
    assert body["nom_pere"] == "Parent Exemple"
    assert body["promotion"] == "2024-2027"


def test_unknown_specialite_returns_404(client, scol):
    response = client.post("/api/etudiants", json={**DETAILS, "specialite_id": 999}, headers=scol)

    assert response.status_code == 404


def test_certificate_snapshot_contains_civil_details(scene, db):
    donnees = service.donnees_certificat(db, scene["etudiant"], scene["annee"])

    assert donnees["etudiant"]["date_naissance"] == "2000-01-01"
    assert donnees["etudiant"]["nom_mere"] == "Parent Exemple"
    assert donnees["promotion"] == "2024-2027"
    assert donnees["specialite"] is None