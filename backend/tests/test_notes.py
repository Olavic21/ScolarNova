import pytest

from app.models.user import Role

PWD = "secret-123"


def login(client, username: str) -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": PWD}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scene(client, make_user):
    """Un étudiant inscrit en ITT1, un enseignant affecté à UE1 seulement, et une UE d'un autre niveau."""
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("scol1", PWD, Role.SCOLARITE)
    ens_user = make_user("ens1", PWD, Role.ENSEIGNANT)
    etud_user = make_user("etud1", PWD, Role.ETUDIANT)
    admin = login(client, "admin1")
    scol = login(client, "scol1")

    cycle = client.post("/api/referentiel/cycles", json={"code": "LICENCE", "libelle": "Licence"},
                        headers=admin).json()["id"]
    cursus = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"},
                         headers=admin).json()["id"]
    niveau1 = client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT1", "libelle": "ITT1"},
                          headers=admin).json()["id"]
    niveau2 = client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT2", "libelle": "ITT2"},
                          headers=admin).json()["id"]
    annee = client.post("/api/annees", json={"code": "2026-2027"}, headers=scol).json()["id"]
    ue1 = client.post("/api/ues", json={"niveau_id": niveau1, "code": "UE1", "libelle": "UE1"}, headers=scol).json()["id"]
    ue2 = client.post("/api/ues", json={"niveau_id": niveau1, "code": "UE2", "libelle": "UE2"}, headers=scol).json()["id"]
    ue_autre = client.post("/api/ues", json={"niveau_id": niveau2, "code": "UE9", "libelle": "UE9"},
                           headers=scol).json()["id"]

    etudiant = client.post("/api/etudiants", json={"matricule": "24T052", "nom": "Dupont", "prenom": "Alice"},
                           headers=scol).json()["id"]
    client.put(f"/api/etudiants/{etudiant}/compte", json={"utilisateur_id": etud_user.id}, headers=scol)
    inscription = client.post("/api/inscriptions",
                              json={"etudiant_id": etudiant, "niveau_id": niveau1, "annee_id": annee},
                              headers=scol).json()["id"]

    enseignant = client.post("/api/enseignants", json={"matricule": "ENS001", "nom": "Martin", "prenom": "Jean"},
                             headers=scol).json()["id"]
    client.put(f"/api/enseignants/{enseignant}/compte", json={"utilisateur_id": ens_user.id}, headers=scol)
    client.post("/api/affectations", json={"enseignant_id": enseignant, "ue_id": ue1, "annee_id": annee},
                headers=scol)

    return {
        "scol": scol,
        "ens": login(client, "ens1"),
        "etud": login(client, "etud1"),
        "inscription": inscription,
        "ue1": ue1,
        "ue2": ue2,
        "ue_autre": ue_autre,
    }


def saisir(client, headers, scene, ue: str = "ue1", valeur: float = 14.5):
    return client.post("/api/notes",
                       json={"inscription_id": scene["inscription"], "ue_id": scene[ue], "valeur": valeur},
                       headers=headers)


def test_affected_teacher_creates_draft(client, scene):
    response = saisir(client, scene["ens"], scene)

    assert response.status_code == 201
    assert response.json()["statut"] == "brouillon"


def test_teacher_not_affected_to_ue_is_refused(client, scene):
    response = saisir(client, scene["ens"], scene, ue="ue2")

    assert response.status_code == 403


def test_note_for_ue_of_another_level_is_refused(client, scene):
    response = saisir(client, scene["scol"], scene, ue="ue_autre")

    assert response.status_code == 409


def test_value_out_of_range_is_rejected(client, scene):
    response = saisir(client, scene["ens"], scene, valeur=21)

    assert response.status_code == 422


def test_published_note_is_locked_for_teacher(client, scene):
    note_id = saisir(client, scene["ens"], scene).json()["id"]
    client.post(f"/api/notes/{note_id}/publier", headers=scene["scol"])

    response = client.put(f"/api/notes/{note_id}", json={"valeur": 12}, headers=scene["ens"])

    assert response.status_code == 403


def test_scolarite_corrects_published_note(client, scene):
    note_id = saisir(client, scene["ens"], scene).json()["id"]
    client.post(f"/api/notes/{note_id}/publier", headers=scene["scol"])

    response = client.put(f"/api/notes/{note_id}", json={"valeur": 12}, headers=scene["scol"])

    assert response.status_code == 200
    assert response.json()["valeur"] == 12.0


def test_student_sees_only_published_notes(client, scene):
    publiee = saisir(client, scene["ens"], scene, ue="ue1").json()["id"]
    saisir(client, scene["scol"], scene, ue="ue2")  # reste en brouillon
    client.post(f"/api/notes/{publiee}/publier", headers=scene["scol"])

    notes = client.get("/api/notes/mes-notes", headers=scene["etud"]).json()

    assert [n["id"] for n in notes] == [publiee]


def test_publishing_twice_returns_409(client, scene):
    note_id = saisir(client, scene["ens"], scene).json()["id"]
    client.post(f"/api/notes/{note_id}/publier", headers=scene["scol"])

    response = client.post(f"/api/notes/{note_id}/publier", headers=scene["scol"])

    assert response.status_code == 409