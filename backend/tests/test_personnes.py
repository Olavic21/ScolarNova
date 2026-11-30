import pytest

from app.models.user import Role


@pytest.fixture
def scol_headers(client, make_user):
    make_user("scol1", "secret-123", Role.SCOLARITE)
    token = client.post("/api/auth/login", json={"username": "scol1", "password": "secret-123"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def enseignant_headers(client, make_user):
    make_user("ens1", "secret-123", Role.ENSEIGNANT)
    token = client.post("/api/auth/login", json={"username": "ens1", "password": "secret-123"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def etudiant(matricule="24T052", nom="Dupont", prenom="Alice"):
    return {"matricule": matricule, "nom": nom, "prenom": prenom}


def test_scolarite_creates_and_lists_students(client, scol_headers):
    response = client.post("/api/etudiants", json=etudiant(), headers=scol_headers)

    assert response.status_code == 201
    assert response.json()["actif"] is True
    listing = client.get("/api/etudiants", headers=scol_headers).json()
    assert [e["matricule"] for e in listing] == ["24T052"]


def test_duplicate_matricule_returns_409(client, scol_headers):
    client.post("/api/etudiants", json=etudiant(), headers=scol_headers)

    response = client.post("/api/etudiants", json=etudiant(nom="Autre"), headers=scol_headers)

    assert response.status_code == 409


def test_unknown_student_returns_404(client, scol_headers):
    response = client.get("/api/etudiants/999", headers=scol_headers)

    assert response.status_code == 404


def test_update_changes_only_sent_fields(client, scol_headers):
    student_id = client.post("/api/etudiants", json=etudiant(), headers=scol_headers).json()["id"]

    response = client.put(f"/api/etudiants/{student_id}", json={"nom": "Martin"}, headers=scol_headers)

    assert response.status_code == 200
    assert response.json()["nom"] == "Martin"
    assert response.json()["prenom"] == "Alice"


def test_delete_deactivates_without_removing(client, scol_headers):
    student_id = client.post("/api/etudiants", json=etudiant(), headers=scol_headers).json()["id"]

    response = client.delete(f"/api/etudiants/{student_id}", headers=scol_headers)

    assert response.status_code == 200
    assert response.json()["actif"] is False
    assert client.get(f"/api/etudiants/{student_id}", headers=scol_headers).status_code == 200


def test_teacher_cannot_access_students(client, enseignant_headers):
    response = client.get("/api/etudiants", headers=enseignant_headers)

    assert response.status_code == 403