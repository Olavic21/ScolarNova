"""Tests de validation des phases SIGIS : parcours fonctionnels, sécurité et traçabilité."""

import pytest

from app.core.rate_limit import reset_all
from app.models.user import Role

PWD = "secret-123"


def login(client, username: str, password: str = PWD) -> dict:
    return client.post("/api/auth/login", json={"username": username, "password": password})


def headers(client, username: str) -> dict:
    token = login(client, username).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def scene(client, make_user):
    """Scénario complet : admin, scolarité, enseignant affecté, étudiant inscrit."""
    reset_all()
    make_user("admin1", PWD, Role.ADMINISTRATEUR)
    make_user("scol1", PWD, Role.SCOLARITE)
    ens = make_user("ens1", PWD, Role.ENSEIGNANT)
    etud = make_user("etud1", PWD, Role.ETUDIANT)
    autre = make_user("etud2", PWD, Role.ETUDIANT)

    a = headers(client, "admin1")
    s = headers(client, "scol1")

    cycle = client.post("/api/referentiel/cycles", json={"code": "LIC", "libelle": "Licence"}, headers=a).json()["id"]
    cursus = client.post("/api/referentiel/cursus", json={"cycle_id": cycle, "code": "ITT", "libelle": "ITT"}, headers=a).json()["id"]
    niveau = client.post("/api/referentiel/niveaux", json={"cursus_id": cursus, "code": "ITT1", "libelle": "ITT1"}, headers=a).json()["id"]
    annee = client.post("/api/annees", json={"code": "2026-2027"}, headers=s).json()["id"]
    ue = client.post("/api/ues", json={"niveau_id": niveau, "code": "UE1", "libelle": "Réseaux", "credits": 6}, headers=s).json()["id"]

    etudiant = client.post("/api/etudiants", json={
        "matricule": "SIG001", "nom": "Dupont", "prenom": "Alice", "promotion": "2026-2029"
    }, headers=s).json()["id"]
    client.put(f"/api/etudiants/{etudiant}/compte", json={"utilisateur_id": etud.id}, headers=s)
    inscription = client.post("/api/inscriptions",
                              json={"etudiant_id": etudiant, "niveau_id": niveau, "annee_id": annee},
                              headers=s).json()["id"]

    enseignant = client.post("/api/enseignants", json={"matricule": "ENS01", "nom": "Martin", "prenom": "Jean"},
                             headers=s).json()["id"]
    client.put(f"/api/enseignants/{enseignant}/compte", json={"utilisateur_id": ens.id}, headers=s)
    client.post("/api/affectations", json={"enseignant_id": enseignant, "ue_id": ue, "annee_id": annee}, headers=s)

    return {
        "admin": a, "scol": s, "ens": headers(client, "ens1"),
        "etud": headers(client, "etud1"), "autre": headers(client, "etud2"),
        "niveau": niveau, "annee": annee, "ue": ue,
        "etudiant": etudiant, "inscription": inscription, "enseignant": enseignant,
    }


def test_parcours_fonctionnel_complet(client, scene):
    """Connexion → création étudiant → inscription → saisie note → publication → consultation → PDF."""
    # Saisie par l'enseignant affecté
    r = client.post("/api/notes", json={
        "inscription_id": scene["inscription"], "ue_id": scene["ue"], "valeur": 14.5,
    }, headers=scene["ens"])
    assert r.status_code == 201
    note_id = r.json()["id"]
    assert r.json()["statut"] == "brouillon"

    # Étudiant : aucune note avant publication
    assert client.get("/api/notes/mes-notes", headers=scene["etud"]).json() == []

    # Publication par la scolarité
    assert client.post(f"/api/notes/{note_id}/publier", headers=scene["scol"]).status_code == 200
    notes_etud = client.get("/api/notes/mes-notes", headers=scene["etud"]).json()
    assert [n["id"] for n in notes_etud] == [note_id]

    # Émission d'un certificat + téléchargement PDF par l'étudiant propriétaire
    doc = client.post("/api/documents/certificat-scolarite", json={
        "etudiant_id": scene["etudiant"], "annee_id": scene["annee"],
    }, headers=scene["scol"])
    assert doc.status_code == 201
    pdf = client.get(f"/api/documents/{doc.json()['id']}/pdf", headers=scene["etud"])
    assert pdf.status_code == 200 and pdf.content.startswith(b"%PDF")

    # Notification créée par l'émission
    notifs = client.get("/api/notifications/mes-notifications", headers=scene["etud"]).json()
    assert any(n["categorie"] == "documents" for n in notifs)


def test_dashboard_stats_sont_reelles_et_scoppees(client, scene):
    admin = client.get("/api/dashboard/stats", headers=scene["admin"]).json()
    assert admin["compteurs"]["etudiants"] == 1
    assert admin["compteurs"]["enseignants"] == 1
    assert admin["compteurs"]["inscriptions"] == 1
    assert admin["repartition"]["par_niveau"][0]["code"] == "ITT1"
    assert admin["activites_recentes"][0]["auteur"] in ("admin1", "scol1")

    ens = client.get("/api/dashboard/stats", headers=scene["ens"]).json()
    assert ens["compteurs"]["ues"] == 1
    assert ens["compteurs"]["etudiants"] == 1

    etud = client.get("/api/dashboard/stats", headers=scene["etud"]).json()
    assert etud["compteurs"]["inscriptions"] == 1
    assert etud["compteurs"]["notes_publiees"] == 0


def test_espaces_enseignant_et_etudiant_scopes(client, scene):
    ues = client.get("/api/enseignant/ues", headers=scene["ens"]).json()
    assert len(ues) == 1 and ues[0]["code"] == "UE1" and ues[0]["effectif"] == 1
    classes = client.get("/api/enseignant/classes", headers=scene["ens"]).json()
    assert len(classes) == 1 and classes[0]["effectif"] == 1
    etudiants = client.get(f"/api/enseignant/etudiants?ue_id={scene['ue']}", headers=scene["ens"]).json()
    assert len(etudiants) == 1 and etudiants[0]["note_id"] is None

    # Un étudiant ne peut pas accéder aux vues enseignant
    assert client.get("/api/enseignant/ues", headers=scene["etud"]).status_code == 403
    # Un autre étudiant ne peut pas lire le parcours du premier (RG-11)
    assert client.get(f"/api/etudiants/{scene['etudiant']}/inscriptions", headers=scene["autre"]).status_code == 403
    assert len(client.get("/api/inscriptions/mes-inscriptions", headers=scene["etud"]).json()) == 1


def test_recherche_globale_respecte_les_roles(client, scene):
    doc = client.post("/api/documents/certificat-scolarite", json={
        "etudiant_id": scene["etudiant"], "annee_id": scene["annee"],
    }, headers=scene["scol"]).json()
    numero = doc["numero"]

    assert any(i["type"] == "etudiant" and i["id"] == scene["etudiant"]
               for i in client.get("/api/recherche?q=SIG001", headers=scene["scol"]).json()["items"])
    assert any(i["type"] == "document" and i["id"] == doc["id"]
               for i in client.get(f"/api/recherche?q={numero}", headers=scene["etud"]).json()["items"])
    assert client.get(f"/api/recherche?q={numero}", headers=scene["autre"]).json()["items"] == []
    assert client.get("/api/recherche?q=a", headers=scene["etud"]).status_code == 422


def test_journal_audit_et_pagination(client, scene):
    journal = client.get("/api/audit", headers=scene["admin"]).json()
    assert journal["total"] >= 5
    assert all(e["auteur"] and e["cree_le"] and e["action"] for e in journal["items"])
    pages = client.get("/api/users/pages?page=1&size=2", headers=scene["admin"]).json()
    assert pages["size"] == 2 and pages["total"] == 5 and pages["pages"] == 3
    assert client.get("/api/audit", headers=scene["etud"]).status_code == 403


def test_gestion_comptes_administrateur(client, scene):
    r = client.post("/api/users", json={
        "username": "nouveau", "password": "MotDePasse123!", "role": "scolarite"
    }, headers=scene["admin"])
    assert r.status_code == 201
    uid = r.json()["id"]
    assert client.patch(f"/api/users/{uid}", json={"actif": False}, headers=scene["admin"]).json()["actif"] is False
    assert login(client, "nouveau", "MotDePasse123!").status_code == 401
    assert client.post("/api/users", json={"username": "x", "password": "MotDePasse123!", "role": "scolarite"},
                       headers=scene["scol"]).status_code == 403
    assert client.get("/api/users/roles", headers=scene["admin"]).json()[0]["permissions"]


def test_securite_refresh_logout_et_limitation(client, scene):
    token = login(client, "scol1").json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}

    # Renouvellement
    r = client.post("/api/auth/refresh", headers=h)
    assert r.status_code == 200 and r.json()["access_token"] != token
    nouveau = {"Authorization": f"Bearer {r.json()['access_token']}"}

    # Déconnexion : révocation côté serveur
    assert client.post("/api/auth/logout", headers=nouveau).status_code == 204
    assert client.get("/api/auth/me", headers=nouveau).status_code == 401

    # Tentatives répétées : 429
    reset_all()
    for _ in range(5):
        assert login(client, "scol1", "mauvais").status_code == 401
    assert login(client, "scol1", PWD).status_code == 429
    reset_all()


def test_notifications_stats_et_tout_lire(client, scene):
    client.post("/api/notes", json={"inscription_id": scene["inscription"], "ue_id": scene["ue"], "valeur": 12},
                headers=scene["scol"])
    note_id = client.get("/api/notes", headers=scene["scol"]).json()[0]["id"]
    client.post(f"/api/notes/{note_id}/publier", headers=scene["scol"])

    stats = client.get("/api/notifications/stats", headers=scene["etud"]).json()
    assert stats["non_lues"] == 1 and "notes" in stats["categories"]
    assert client.post("/api/notifications/tout-lire", headers=scene["etud"]).json()["mises_a_jour"] == 1
    assert client.get("/api/notifications/stats", headers=scene["etud"]).json()["non_lues"] == 0
    assert client.get("/api/notifications/stats", headers=scene["autre"]).json()["non_lues"] == 0


def test_documents_liste_scoppee(client, scene):
    doc = client.post("/api/documents/certificat-scolarite", json={
        "etudiant_id": scene["etudiant"], "annee_id": scene["annee"],
    }, headers=scene["scol"]).json()
    assert len(client.get("/api/documents", headers=scene["scol"]).json()) == 1
    assert [d["id"] for d in client.get("/api/documents", headers=scene["etud"]).json()] == [doc["id"]]
    assert client.get("/api/documents", headers=scene["autre"]).json() == []
    assert client.get("/api/documents", headers=scene["ens"]).status_code == 403


def test_coefficients_et_attestation_reussite(client, scene):
    ue_payload = client.get("/api/ues", headers=scene["scol"]).json()
    ue = next(item for item in ue_payload if item["id"] == scene["ue"])
    assert float(ue["coefficient"]) == 1.0

    note = client.post("/api/notes", json={
        "inscription_id": scene["inscription"],
        "ue_id": scene["ue"],
        "valeur": 14,
    }, headers=scene["ens"]).json()
    client.post(f"/api/notes/{note['id']}/publier", headers=scene["scol"])

    doc = client.post("/api/documents/attestation-reussite", json={
        "etudiant_id": scene["etudiant"],
        "annee_id": scene["annee"],
    }, headers=scene["scol"])
    assert doc.status_code == 201
    assert doc.json()["type"] == "attestation_reussite"
    pdf = client.get(f"/api/documents/{doc.json()['id']}/pdf", headers=scene["etud"])
    assert pdf.status_code == 200 and pdf.content.startswith(b"%PDF")
