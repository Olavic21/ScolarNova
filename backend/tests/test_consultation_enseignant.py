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
    etud_user = make_user("etud1", PWD, Role.ETUDIANT)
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
    ue2 = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE2", "libelle": "UE2", "credits": 4},
                      headers=scol).json()["id"]

    etudiant = client.post("/api/etudiants", json={"matricule": "TEST001", "nom": "Exemple", "prenom": "Test"},
                           headers=scol).json()["id"]
    client.put(f"/api/etudiants/{etudiant}/compte", json={"utilisateur_id": etud_user.id}, headers=scol)
    inscription = client.post("/api/inscriptions",
                              json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee},
                              headers=scol).json()["id"]

    enseignant = client.post("/api/enseignants", json={"matricule": "ENS001", "nom": "Martin", "prenom": "Jean"},
                             headers=scol).json()["id"]
    client.put(f"/api/enseignants/{enseignant}/compte", json={"utilisateur_id": ens_user.id}, headers=scol)
    client.post("/api/affectations", json={"enseignant_id": enseignant, "ue_id": ue1, "annee_id": annee},
                headers=scol)

    # Une note dans l'UE affectée (saisie par l'enseignant), une dans l'UE non affectée (saisie par la scolarité)
    client.post("/api/notes", json={"inscription_id": inscription, "ue_id": ue1, "valeur": 12},
                headers=login(client, "ens1"))
    client.post("/api/notes", json={"inscription_id": inscription, "ue_id": ue2, "valeur": 9},
                headers=scol)

    return {"scol": scol, "ens": login(client, "ens1"), "etud": login(client, "etud1"), "annee": annee}


def test_teacher_sees_only_notes_of_own_ues(client, scene):
    notes = client.get("/api/notes/mes-ues", headers=scene["ens"]).json()

    assert len(notes) == 1
    assert notes[0]["valeur"] == 12.0
    assert notes[0]["statut"] == "brouillon"


def test_filter_by_year(client, scene):
    autre_annee = client.post("/api/annees", json={"code": "2027-2028"}, headers=scene["scol"]).json()["id"]

    assert client.get(f"/api/notes/mes-ues?annee_id={autre_annee}", headers=scene["ens"]).json() == []
    assert len(client.get(f"/api/notes/mes-ues?annee_id={scene['annee']}", headers=scene["ens"]).json()) == 1


def test_student_cannot_use_teacher_listing(client, scene):
    response = client.get("/api/notes/mes-ues", headers=scene["etud"])

    assert response.status_code == 403