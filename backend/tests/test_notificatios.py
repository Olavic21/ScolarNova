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
    ue1 = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE1", "libelle": "UE1", "credits": 6},
                      headers=scol).json()["id"]

    etudiant = client.post("/api/etudiants", json={"matricule": "TEST001", "nom": "Exemple", "prenom": "Test"},
                           headers=scol).json()["id"]
    client.put(f"/api/etudiants/{etudiant}/compte", json={"utilisateur_id": etud_user.id}, headers=scol)
    inscription = client.post("/api/inscriptions",
                              json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee},
                              headers=scol).json()["id"]
    note = client.post("/api/notes", json={"inscription_id": inscription, "ue_id": ue1, "valeur": 14},
                       headers=scol).json()["id"]

    return {"scol": scol, "etud": login(client, "etud1"), "autre": login(client, "etud2"), "note": note}


def test_publication_notifies_student(client, scene):
    client.post(f"/api/notes/{scene['note']}/publier", headers=scene["scol"])

    notifications = client.get("/api/notifications/mes-notifications", headers=scene["etud"]).json()

    assert len(notifications) == 1
    assert notifications[0]["titre"] == "Nouvelle note publiée"
    assert notifications[0]["lue"] is False


def test_other_user_sees_no_notification(client, scene):
    client.post(f"/api/notes/{scene['note']}/publier", headers=scene["scol"])

    notifications = client.get("/api/notifications/mes-notifications", headers=scene["autre"]).json()

    assert notifications == []


def test_only_owner_can_mark_as_read(client, scene):
    client.post(f"/api/notes/{scene['note']}/publier", headers=scene["scol"])
    notification_id = client.get("/api/notifications/mes-notifications",
                                 headers=scene["etud"]).json()[0]["id"]

    refused = client.post(f"/api/notifications/{notification_id}/lue", headers=scene["autre"])
    accepted = client.post(f"/api/notifications/{notification_id}/lue", headers=scene["etud"])

    assert refused.status_code == 403
    assert accepted.status_code == 200
    assert accepted.json()["lue"] is True