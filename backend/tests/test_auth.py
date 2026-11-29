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