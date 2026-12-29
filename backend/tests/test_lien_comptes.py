import pytest

from app.models.user import Role


def login_headers(client, username: str, password: str = "secret-123") -> dict:
    token = client.post("/api/auth/login", json={"username": username, "password": password}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scol_headers(client, make_user):
    make_user("scol1", "secret-123", Role.SCOLARITE)
    return login_headers(client, "scol1")


@pytest.fixture
def etudiant_user(make_user):
    return make_user("etud1", "secret-123", Role.ETUDIANT)


def create_etudiant(client, headers, matricule: str) -> int:
    response = client.post(
        "/api/etudiants",
        json={"matricule": matricule, "nom": "Dupont", "prenom": "Alice"},
        headers=headers,
    )
    return response.json()["id"]


def link(client, headers, fiche_id: int, utilisateur_id: int):
    return client.put(f"/api/etudiants/{fiche_id}/compte",
                      json={"utilisateur_id": utilisateur_id}, headers=headers)


def test_scolarite_links_student_account(client, scol_headers, etudiant_user):
    fiche_id = create_etudiant(client, scol_headers, "24T052")

    response = link(client, scol_headers, fiche_id, etudiant_user.id)

    assert response.status_code == 200
    assert response.json()["utilisateur_id"] == etudiant_user.id


def test_link_rejects_account_with_other_role(client, scol_headers, make_user):
    autre = make_user("scol2", "secret-123", Role.SCOLARITE)
    fiche_id = create_etudiant(client, scol_headers, "24T052")

    response = link(client, scol_headers, fiche_id, autre.id)

    assert response.status_code == 409


def test_link_unknown_account_returns_404(client, scol_headers):
    fiche_id = create_etudiant(client, scol_headers, "24T052")

    response = link(client, scol_headers, fiche_id, 999)

    assert response.status_code == 404


def test_account_cannot_be_linked_to_two_records(client, scol_headers, etudiant_user):
    premiere = create_etudiant(client, scol_headers, "24T052")
    seconde = create_etudiant(client, scol_headers, "24T053")
    assert link(client, scol_headers, premiere, etudiant_user.id).status_code == 200

    response = link(client, scol_headers, seconde, etudiant_user.id)

    assert response.status_code == 409


def test_student_reads_own_record_only(client, scol_headers, etudiant_user):
    mine = create_etudiant(client, scol_headers, "24T052")
    other = create_etudiant(client, scol_headers, "24T053")
    link(client, scol_headers, mine, etudiant_user.id)
    student_headers = login_headers(client, "etud1")

    assert client.get(f"/api/etudiants/{mine}", headers=student_headers).status_code == 200
    assert client.get(f"/api/etudiants/{other}", headers=student_headers).status_code == 403


def test_student_cannot_link_accounts(client, scol_headers, etudiant_user):
    fiche_id = create_etudiant(client, scol_headers, "24T052")
    student_headers = login_headers(client, "etud1")

    response = link(client, student_headers, fiche_id, etudiant_user.id)

    assert response.status_code == 403