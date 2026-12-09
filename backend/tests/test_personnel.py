import pytest

from app.models.user import Role

PWD = "secret-123"


def login(client, username: str) -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": PWD}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scene(client, make_user):
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("ens1", PWD, Role.ENSEIGNANT)
    pers_user = make_user("pers1", PWD, Role.ADMINISTRATIF)
    admin = login(client, "admin1")

    fiche = client.post("/api/personnel",
                        json={"matricule": "PER001", "nom": "Exemple", "prenom": "Test"},
                        headers=admin).json()["id"]
    client.put(f"/api/personnel/{fiche}/compte", json={"utilisateur_id": pers_user.id}, headers=admin)
    autre = client.post("/api/personnel",
                        json={"matricule": "PER002", "nom": "Autre", "prenom": "Test"},
                        headers=admin).json()["id"]

    return {"admin": admin, "pers": login(client, "pers1"), "ens": login(client, "ens1"),
            "fiche": fiche, "autre": autre}


def test_personnel_reads_own_record_only(client, scene):
    assert client.get(f"/api/personnel/{scene['fiche']}", headers=scene["pers"]).status_code == 200
    assert client.get(f"/api/personnel/{scene['autre']}", headers=scene["pers"]).status_code == 403


def test_account_must_have_administratif_role(client, scene, make_user):
    ens_user = make_user("ens2", PWD, Role.ENSEIGNANT)

    response = client.put(f"/api/personnel/{scene['autre']}/compte",
                          json={"utilisateur_id": ens_user.id}, headers=scene["admin"])

    assert response.status_code == 409


def test_teacher_cannot_list_personnel(client, scene):
    response = client.get("/api/personnel", headers=scene["ens"])

    assert response.status_code == 403