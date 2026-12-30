from app.models.user import Role


def login(client, username: str, password: str):
    return client.post("/api/auth/login", json={"username": username, "password": password})


def auth_header(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_login_success(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)

    response = login(client, "admin1", "secret-123")

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["role"] == "administrateur"
    assert body["access_token"]


def test_login_wrong_password(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)

    response = login(client, "admin1", "mauvais-mot-de-passe")

    assert response.status_code == 401


def test_gestion_portal_rejects_student(client, make_user):
    make_user("etu1", "secret-123", Role.ETUDIANT)

    response = client.post(
        "/api/auth/login/gestion",
        json={"username": "etu1", "password": "secret-123"},
    )

    assert response.status_code == 403


def test_student_portal_rejects_management_role(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)

    response = client.post(
        "/api/auth/login/etudiant",
        json={"username": "admin1", "password": "secret-123"},
    )

    assert response.status_code == 403


def test_portal_login_allows_matching_role(client, make_user):
    make_user("etu1", "secret-123", Role.ETUDIANT)

    response = client.post(
        "/api/auth/login/etudiant",
        json={"username": "etu1", "password": "secret-123"},
    )

    assert response.status_code == 200
    assert response.json()["role"] == "etudiant"


def test_inactive_user_cannot_login(client, make_user, db):
    user = make_user("scol1", "secret-123", Role.SCOLARITE)
    user.actif = False
    db.commit()

    response = login(client, "scol1", "secret-123")

    assert response.status_code == 401


def test_me_requires_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code in (401, 403)


def test_me_returns_current_user(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)
    token = login(client, "admin1", "secret-123").json()["access_token"]

    response = client.get("/api/auth/me", headers=auth_header(token))

    assert response.status_code == 200
    assert response.json()["username"] == "admin1"


def test_users_list_is_admin_only(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)
    make_user("scol1", "secret-123", Role.SCOLARITE)
    admin_token = login(client, "admin1", "secret-123").json()["access_token"]
    scol_token = login(client, "scol1", "secret-123").json()["access_token"]

    assert client.get("/api/users", headers=auth_header(scol_token)).status_code == 403
    assert client.get("/api/users", headers=auth_header(admin_token)).status_code == 200


def test_only_admin_creates_management_accounts_and_student_accounts_require_profile(client, make_user):
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)
    make_user("scol1", "secret-123", Role.SCOLARITE)
    admin_token = login(client, "admin1", "secret-123").json()["access_token"]
    scol_token = login(client, "scol1", "secret-123").json()["access_token"]

    payload = {"username": "new_scolarite", "password": "secret-456", "role": "scolarite"}
    assert client.post("/api/users", json=payload, headers=auth_header(scol_token)).status_code == 403
    assert client.post("/api/users", json=payload, headers=auth_header(admin_token)).status_code == 201

    student_payload = {**payload, "username": "unlinked_student", "role": "etudiant"}
    response = client.post("/api/users", json=student_payload, headers=auth_header(admin_token))
    assert response.status_code == 422


def test_student_account_cannot_be_promoted_to_management_role(client, make_user):
    student = make_user("etu1", "secret-123", Role.ETUDIANT)
    make_user("admin1", "secret-123", Role.ADMINISTRATEUR)
    admin_token = login(client, "admin1", "secret-123").json()["access_token"]

    response = client.patch(
        f"/api/users/{student.id}",
        json={"role": "administrateur"},
        headers=auth_header(admin_token),
    )

    assert response.status_code == 422