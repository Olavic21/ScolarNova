import pytest

from app.models.user import Role


def login_headers(client, username: str, password: str = "secret-123") -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": password}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)
    return login_headers(client, "admin1")


@pytest.fixture
def scol_headers(client, make_user):
    make_user("scol1", "secret-123", Role.SCOLARITE)
    return login_headers(client, "scol1")


@pytest.fixture
def enseignant_headers(client, make_user):
    make_user("ens1", "secret-123", Role.ENSEIGNANT)
    return login_headers(client, "ens1")


@pytest.fixture
def niveau_id(client, admin_headers):
    cycle = client.post("/api/referentiel/cycles", json={"code": "LICENCE", "libelle": "Licence"},
                        headers=admin_headers).json()["id"]
    cursus = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"},
                         headers=admin_headers).json()["id"]
    return client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT3", "libelle": "ITT3"},
                       headers=admin_headers).json()["id"]


def create_etudiant(client, headers, matricule: str) -> int:
    return client.post("/api/etudiants",
                       json={"matricule": matricule, "nom": "Dupont", "prenom": matricule},
                       headers=headers).json()["id"]


def create_enseignant(client, headers, matricule: str) -> int:
    return client.post("/api/enseignants",
                       json={"matricule": matricule, "nom": "Martin", "prenom": matricule},
                       headers=headers).json()["id"]


def create_annee(client, headers, code: str = "2026-2027") -> int:
    return client.post("/api/annees", json={"code": code}, headers=headers).json()["id"]


def create_ue(client, headers, niveau_id: int, code: str = "UE1") -> int:
    return client.post("/api/ues",
                       json={"niveau_id": niveau_id, "code": code, "libelle": code, "credits": 6},
                       headers=headers).json()["id"]


def test_scolarite_creates_year_and_ue(client, scol_headers, niveau_id):
    annee = client.post("/api/annees", json={"code": "2026-2027"}, headers=scol_headers)
    ue = client.post("/api/ues", json={"niveau_id": niveau_id, "code": "UE1", "libelle": "Algorithmique", "credits": 6},
                     headers=scol_headers)

    assert annee.status_code == 201
    assert ue.status_code == 201
    assert [u["code"] for u in client.get("/api/ues", headers=scol_headers).json()] == ["UE1"]


def test_student_enrolled_once_per_year(client, scol_headers, niveau_id):
    etudiant_id = create_etudiant(client, scol_headers, "24T052")
    annee_id = create_annee(client, scol_headers)
    payload = {"etudiant_id": etudiant_id, "niveau_id": niveau_id, "annee_id": annee_id}

    first = client.post("/api/inscriptions", json=payload, headers=scol_headers)
    second = client.post("/api/inscriptions", json=payload, headers=scol_headers)

    assert first.status_code == 201
    assert second.status_code == 409


def test_inactive_student_cannot_be_enrolled(client, scol_headers, niveau_id):
    etudiant_id = create_etudiant(client, scol_headers, "24T052")
    client.delete(f"/api/etudiants/{etudiant_id}", headers=scol_headers)
    annee_id = create_annee(client, scol_headers)

    response = client.post("/api/inscriptions",
                           json={"etudiant_id": etudiant_id, "niveau_id": niveau_id, "annee_id": annee_id},
                           headers=scol_headers)

    assert response.status_code == 409


def test_teacher_assigned_once_per_ue_and_year(client, scol_headers, niveau_id):
    enseignant_id = create_enseignant(client, scol_headers, "ENS001")
    ue_id = create_ue(client, scol_headers, niveau_id)
    annee_id = create_annee(client, scol_headers)
    payload = {"enseignant_id": enseignant_id, "ue_id": ue_id, "annee_id": annee_id}

    first = client.post("/api/affectations", json=payload, headers=scol_headers)
    second = client.post("/api/affectations", json=payload, headers=scol_headers)

    assert first.status_code == 201
    assert second.status_code == 409


def test_ue_with_unknown_niveau_returns_404(client, scol_headers):
    response = client.post("/api/ues", json={"niveau_id": 999, "code": "UE1", "libelle": "UE1"},
                           headers=scol_headers)

    assert response.status_code == 404


def test_teacher_cannot_enrol_student(client, scol_headers, enseignant_headers, niveau_id):
    etudiant_id = create_etudiant(client, scol_headers, "24T052")
    annee_id = create_annee(client, scol_headers)

    response = client.post("/api/inscriptions",
                           json={"etudiant_id": etudiant_id, "niveau_id": niveau_id, "annee_id": annee_id},
                           headers=enseignant_headers)

    assert response.status_code == 403