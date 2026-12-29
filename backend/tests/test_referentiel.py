import pytest

from app.models.user import Role


@pytest.fixture
def admin_headers(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)
    token = client.post("/api/auth/login", json={"username": "admin1", "password": "secret-123"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scol_headers(client, make_user):
    make_user("scol1", "secret-123", Role.SCOLARITE)
    token = client.post("/api/auth/login", json={"username": "scol1", "password": "secret-123"}).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def post(client, headers, path, payload):
    return client.post(f"/api/referentiel/{path}", json=payload, headers=headers)


def test_admin_builds_full_branch_and_reads_tree(client, admin_headers):
    cycle = post(client, admin_headers, "cycles", {"code": "LICENCE", "libelle": "Premier cycle — Licence"})
    assert cycle.status_code == 201
    cycle_id = cycle.json()["id"]

    cursus = post(client, admin_headers, "cursus",
                  {"cycle_id": cycle_id, "code": "ITT", "libelle": "Ingénieurs des Travaux des Télécommunications"})
    assert cursus.status_code == 201
    cursus_id = cursus.json()["id"]

    niveau = post(client, admin_headers, "niveaux", {"cursus_id": cursus_id, "code": "ITT3", "libelle": "ITT3"})
    assert niveau.status_code == 201
    niveau_id = niveau.json()["id"]

    filiere = post(client, admin_headers, "filieres", {"niveau_id": niveau_id, "code": "ITT3-IR", "libelle": "ITT3-IR"})
    assert filiere.status_code == 201

    tree = client.get("/api/referentiel/arbre", headers=admin_headers).json()
    assert tree[0]["code"] == "LICENCE"
    assert tree[0]["cursus"][0]["code"] == "ITT"
    assert tree[0]["cursus"][0]["niveaux"][0]["code"] == "ITT3"
    assert tree[0]["cursus"][0]["niveaux"][0]["filieres"][0]["code"] == "ITT3-IR"


def test_scolarite_cannot_create_cycle(client, scol_headers):
    response = post(client, scol_headers, "cycles", {"code": "MASTER", "libelle": "Second cycle"})

    assert response.status_code == 403


def test_scolarite_can_read_tree(client, scol_headers):
    response = client.get("/api/referentiel/arbre", headers=scol_headers)

    assert response.status_code == 200


def test_cursus_with_unknown_cycle_returns_404(client, admin_headers):
    response = post(client, admin_headers, "cursus", {"cycle_id": 999, "code": "IPT", "libelle": "IPT"})

    assert response.status_code == 404


def test_duplicate_niveau_in_same_cursus_returns_409(client, admin_headers):
    cycle_id = post(client, admin_headers, "cycles", {"code": "LICENCE", "libelle": "Licence"}).json()["id"]
    cursus_id = post(client, admin_headers, "cursus",
                     {"cycle_id": cycle_id, "code": "ITT", "libelle": "ITT"}).json()["id"]
    post(client, admin_headers, "niveaux", {"cursus_id": cursus_id, "code": "ITT1", "libelle": "ITT1"})

    response = post(client, admin_headers, "niveaux", {"cursus_id": cursus_id, "code": "ITT1", "libelle": "doublon"})

    assert response.status_code == 409


def test_duplicate_filiere_code_returns_409(client, admin_headers):
    cycle_id = post(client, admin_headers, "cycles", {"code": "LICENCE", "libelle": "Licence"}).json()["id"]
    cursus_id = post(client, admin_headers, "cursus",
                     {"cycle_id": cycle_id, "code": "ITT", "libelle": "ITT"}).json()["id"]
    niveau_id = post(client, admin_headers, "niveaux",
                     {"cursus_id": cursus_id, "code": "ITT3", "libelle": "ITT3"}).json()["id"]
    post(client, admin_headers, "filieres", {"niveau_id": niveau_id, "code": "ITT3-RC", "libelle": "ITT3-RC"})

    response = post(client, admin_headers, "filieres",
                    {"niveau_id": niveau_id, "code": "ITT3-RC", "libelle": "doublon"})

    assert response.status_code == 409