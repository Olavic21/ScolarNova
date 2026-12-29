import pytest

from app.models.user import Role

PWD = "secret-123"


def login(client, username: str) -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": PWD}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scene(client, make_user):
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("scol1", PWD, Role.SCOLARITE)
    admin = login(client, "admin1")
    scol = login(client, "scol1")

    cycle = client.post("/api/referentiel/cycles", json={"code": "LICENCE", "libelle": "Licence"},
                        headers=admin).json()["id"]
    itt = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"},
                      headers=admin).json()["id"]
    ipt = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "IPT", "libelle": "IPT"},
                      headers=admin).json()["id"]
    itt1 = client.post("/api/referentiel/niveaux", json={"cursus_id": itt, "code": "ITT1", "libelle": "ITT1"},
                       headers=admin).json()["id"]
    itt2 = client.post("/api/referentiel/niveaux", json={"cursus_id": itt, "code": "ITT2", "libelle": "ITT2"},
                       headers=admin).json()["id"]
    ipt1 = client.post("/api/referentiel/niveaux", json={"cursus_id": ipt, "code": "IPT1", "libelle": "IPT1"},
                       headers=admin).json()["id"]

    annee_2025 = client.post("/api/annees", json={"code": "2025-2026"}, headers=scol).json()["id"]
    annee_2026 = client.post("/api/annees", json={"code": "2026-2027"}, headers=scol).json()["id"]

    etudiant = client.post("/api/etudiants", json={"matricule": "TEST001", "nom": "Exemple", "prenom": "Test"},
                           headers=scol).json()["id"]
    client.post("/api/inscriptions",
                json={"etudiant_id": etudiant, "niveau_id": itt1, "annee_id": annee_2025}, headers=scol)

    sans_passe = client.post("/api/etudiants", json={"matricule": "TEST002", "nom": "Autre", "prenom": "Test"},
                             headers=scol).json()["id"]

    return {"scol": scol, "etudiant": etudiant, "sans_passe": sans_passe,
            "itt2": itt2, "ipt1": ipt1, "annee_2026": annee_2026}


def reinscrire(client, scene, etudiant: int, niveau: int):
    return client.post("/api/reinscriptions",
                       json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": scene["annee_2026"]},
                       headers=scene["scol"])


def test_reinscription_next_level_in_same_cursus(client, scene):
    response = reinscrire(client, scene, scene["etudiant"], scene["itt2"])

    assert response.status_code == 201
    assert response.json()["niveau_id"] == scene["itt2"]


def test_student_without_previous_inscription_is_refused(client, scene):
    response = reinscrire(client, scene, scene["sans_passe"], scene["itt2"])

    assert response.status_code == 409


def test_level_from_another_cursus_is_refused(client, scene):
    response = reinscrire(client, scene, scene["etudiant"], scene["ipt1"])

    assert response.status_code == 409


def test_reinscription_twice_is_refused(client, scene):
    reinscrire(client, scene, scene["etudiant"], scene["itt2"])

    response = reinscrire(client, scene, scene["etudiant"], scene["itt2"])

    assert response.status_code == 409