import pytest

from app.models.user import Role

PWD = "secret-123"


def login(client, username: str) -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": PWD}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scene(client, make_user):
    """Deux enseignants affectés à UE1, un étudiant inscrit au même niveau, une année."""
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("scol1", PWD, Role.SCOLARITE)
    ens1_user = make_user("ens1", PWD, Role.ENSEIGNANT)
    ens2_user = make_user("ens2", PWD, Role.ENSEIGNANT)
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
    ue1 = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE1", "libelle": "UE1"},
                      headers=scol).json()["id"]

    e1 = client.post("/api/enseignants", json={"matricule": "ENS001", "nom": "Martin", "prenom": "Jean"},
                     headers=scol).json()["id"]
    client.put(f"/api/enseignants/{e1}/compte", json={"utilisateur_id": ens1_user.id}, headers=scol)
    e2 = client.post("/api/enseignants", json={"matricule": "ENS002", "nom": "Durand", "prenom": "Paul"},
                     headers=scol).json()["id"]
    client.put(f"/api/enseignants/{e2}/compte", json={"utilisateur_id": ens2_user.id}, headers=scol)
    for enseignant in (e1, e2):
        client.post("/api/affectations",
                    json={"enseignant_id": enseignant, "ue_id": ue1, "annee_id": annee}, headers=scol)

    etudiant = client.post("/api/etudiants", json={"matricule": "24T052", "nom": "Dupont", "prenom": "Alice"},
                           headers=scol).json()["id"]
    client.put(f"/api/etudiants/{etudiant}/compte", json={"utilisateur_id": etud_user.id}, headers=scol)
    client.post("/api/inscriptions",
                json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee}, headers=scol)

    return {"scol": scol, "ens1": login(client, "ens1"), "ens2": login(client, "ens2"),
            "etud": login(client, "etud1"), "client": client, "ue1": ue1, "e1": e1, "e2": e2,
            "annee": annee}


def creneau(scene, enseignant: int, salle: str = "A101", groupe: str = "G1",
            debut: str = "08:00:00", fin: str = "10:00:00", ue: int | None = None):
    return scene["client"].post("/api/edt/creneaux", headers=scene["scol"], json={
        "ue_id": ue or scene["ue1"],
        "enseignant_id": enseignant,
        "annee_id": scene["annee"],
        "groupe": groupe,
        "salle": salle,
        "jour": "2026-12-14",
        "debut": debut,
        "fin": fin,
    })


def test_scolarite_creates_unpublished_creneau(client, scene):
    scene["client"] = client
    response = creneau(scene, scene["e1"])

    assert response.status_code == 201
    assert response.json()["publie"] is False


def test_teacher_double_booking_is_refused(client, scene):
    scene["client"] = client
    creneau(scene, scene["e1"], salle="A101", groupe="G1", debut="08:00:00", fin="10:00:00")

    response = creneau(scene, scene["e1"], salle="B201", groupe="G2", debut="09:00:00", fin="11:00:00")

    assert response.status_code == 409


def test_room_double_booking_is_refused(client, scene):
    scene["client"] = client
    creneau(scene, scene["e1"], salle="A101", groupe="G1", debut="08:00:00", fin="10:00:00")

    response = creneau(scene, scene["e2"], salle="A101", groupe="G2", debut="09:00:00", fin="11:00:00")

    assert response.status_code == 409


def test_group_double_booking_is_refused(client, scene):
    scene["client"] = client
    creneau(scene, scene["e1"], salle="A101", groupe="G1", debut="08:00:00", fin="10:00:00")

    response = creneau(scene, scene["e2"], salle="B201", groupe="G1", debut="09:00:00", fin="11:00:00")

    assert response.status_code == 409


def test_back_to_back_creneaux_are_accepted(client, scene):
    scene["client"] = client
    creneau(scene, scene["e1"], debut="08:00:00", fin="10:00:00")

    response = creneau(scene, scene["e1"], debut="10:00:00", fin="12:00:00")

    assert response.status_code == 201


def test_end_before_start_is_rejected(client, scene):
    scene["client"] = client

    response = creneau(scene, scene["e1"], debut="10:00:00", fin="08:00:00")

    assert response.status_code == 422


def test_teacher_not_affected_to_ue_is_refused(client, scene):
    scene["client"] = client
    e3 = client.post("/api/enseignants", json={"matricule": "ENS003", "nom": "Petit", "prenom": "Anne"},
                     headers=scene["scol"]).json()["id"]

    response = creneau(scene, e3)

    assert response.status_code == 409


def test_student_sees_only_published_creneaux(client, scene):
    scene["client"] = client
    creneau_id = creneau(scene, scene["e1"]).json()["id"]
    assert client.get("/api/edt/mes-creneaux", headers=scene["etud"]).json() == []

    client.post(f"/api/edt/creneaux/{creneau_id}/publier", headers=scene["scol"])

    visibles = client.get("/api/edt/mes-creneaux", headers=scene["etud"]).json()
    assert [c["id"] for c in visibles] == [creneau_id]


def test_teacher_sees_only_own_published_creneaux(client, scene):
    scene["client"] = client
    creneau_id = creneau(scene, scene["e1"]).json()["id"]
    client.post(f"/api/edt/creneaux/{creneau_id}/publier", headers=scene["scol"])

    own = client.get("/api/edt/mes-creneaux", headers=scene["ens1"]).json()
    other = client.get("/api/edt/mes-creneaux", headers=scene["ens2"]).json()

    assert [c["id"] for c in own] == [creneau_id]
    assert other == []