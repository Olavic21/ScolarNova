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
    ens_user = make_user("ens1", PWD, Role.ENSEIGNANT)
    admin = login(client, "admin1")
    scol = login(client, "scol1")

    cycle = client.post("/api/referentiel/cycles", json={"code": "LICENCE", "libelle": "Licence"},
                        headers=admin).json()["id"]
    cursus = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"},
                         headers=admin).json()["id"]
    niveau = client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT1", "libelle": "ITT1"},
                         headers=admin).json()["id"]
    annee = client.post("/api/annees", json={"code": "2026-2027"}, headers=scol).json()["id"]
    ue1 = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE1", "libelle": "UE1", "credits": 6},
                      headers=scol).json()["id"]

    etudiant = client.post("/api/etudiants", json={"matricule": "TEST001", "nom": "Exemple", "prenom": "Test"},
                           headers=scol).json()["id"]
    inscription = client.post("/api/inscriptions",
                              json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee},
                              headers=scol).json()["id"]

    enseignant = client.post("/api/enseignants", json={"matricule": "ENS001", "nom": "Martin", "prenom": "Jean"},
                             headers=scol).json()["id"]
    client.put(f"/api/enseignants/{enseignant}/compte", json={"utilisateur_id": ens_user.id}, headers=scol)
    client.post("/api/affectations", json={"enseignant_id": enseignant, "ue_id": ue1, "annee_id": annee},
                headers=scol)

    return {"scol": scol, "ens": login(client, "ens1"), "inscription": inscription, "ue1": ue1}


def saisir(client, scene, valeur: float = 14):
    return client.post("/api/notes",
                       json={"inscription_id": scene["inscription"], "ue_id": scene["ue1"], "valeur": valeur},
                       headers=scene["scol"]).json()["id"]


def publier_et_verrouiller(client, scene) -> int:
    note = saisir(client, scene)
    client.post(f"/api/notes/{note}/publier", headers=scene["scol"])
    client.post(f"/api/notes/{note}/verrouiller", headers=scene["scol"])
    return note


def test_published_note_can_be_locked(client, scene):
    note = saisir(client, scene)
    client.post(f"/api/notes/{note}/publier", headers=scene["scol"])

    response = client.post(f"/api/notes/{note}/verrouiller", headers=scene["scol"])

    assert response.status_code == 200
    assert response.json()["statut"] == "verrouillee"


def test_draft_cannot_be_locked(client, scene):
    note = saisir(client, scene)

    response = client.post(f"/api/notes/{note}/verrouiller", headers=scene["scol"])

    assert response.status_code == 409


def test_locked_note_refused_for_scolarite(client, scene):
    note = publier_et_verrouiller(client, scene)

    response = client.put(f"/api/notes/{note}", json={"valeur": 12}, headers=scene["scol"])

    assert response.status_code == 403


def test_locked_note_refused_for_teacher(client, scene):
    note = publier_et_verrouiller(client, scene)

    response = client.put(f"/api/notes/{note}", json={"valeur": 12}, headers=scene["ens"])

    assert response.status_code == 403


def test_unlock_then_correction_is_allowed(client, scene):
    note = publier_et_verrouiller(client, scene)

    unlocked = client.post(f"/api/notes/{note}/deverrouiller", headers=scene["scol"])
    corrected = client.put(f"/api/notes/{note}", json={"valeur": 12}, headers=scene["scol"])

    assert unlocked.json()["statut"] == "publiee"
    assert corrected.status_code == 200
    assert corrected.json()["valeur"] == 12.0