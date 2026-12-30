# Rapport d'audit — Phase 1 : ScolarNova → SIGIS

Date : 29 décembre 2026 · Branche : `develop` (alignée sur `origin/develop`, commit `75506a0`)

## 1. État du dépôt et précautions prises

- La branche locale `develop` était en retard de **25 commits** sur `origin/develop` et ne contenait que le README ; tout le travail des cinq membres se trouvait sur `origin/develop` (fusions des branches `backend`, `database`, `frontend`, `feature/database-schema`).
- Un fast-forward (`git merge --ff-only origin/develop`) a été effectué **sans toucher aux autres branches** afin de récupérer l'intégralité du travail d'équipe.
- Fichiers non versionnés protégés : `.env` (configuration locale, contenant des secrets) et `backend/` (caches `.pyc` / `.pytest_cache` préexistants). Aucun n'a été modifié ni supprimé.
- Environnement de validation : Python 3.14 (`.venv`), Node 24, PostgreSQL 16 via `docker compose` (base `scolarnova` avec migrations appliquées jusqu'à `6005fa165404` et base `scolarnova_test`).
- **Référence tests (avant toute modification)** : `75 passed` dans `backend/tests` sur PostgreSQL.

## 2. Inventaire fonctionnel

### Backend FastAPI (`backend/`)
- **Core** : `config.py` (Pydantic Settings), `database.py` (SQLAlchemy 2.0), `security.py` (bcrypt + JWT HS256), `dependencies.py` (`get_current_user`, `require_roles`).
- **Modèles SQLAlchemy (14 tables)** : `utilisateur`, `etudiant`, `enseignant`, `personnel_administratif`, `cycle`, `cursus`, `niveau`, `filiere`, `specialite`, `annee_academique`, `unite_enseignement`, `matiere`, `inscription`, `affectation`, `note`, `note_historique`, `creneau`, `notification`, `document_emis`.
- **5 rôles** : `administrateur`, `scolarite`, `enseignant`, `etudiant`, `administratif` (ce dernier n'a pas d'espace dédié dans le frontend actuel).
- **Routes API (10 routers, ~45 endpoints)** :
  - `/api/auth` : login (JWT Bearer), `/me`.
  - `/api/users` : liste (admin uniquement).
  - `/api/referentiel` : arbre + CRUD lecture/création cycles, cursus, niveaux, filières, spécialités.
  - `/api/etudiants`, `/api/enseignants`, `/api/personnel` : création, liste (staff), lecture (propriétaire ou staff), mise à jour, liaison de compte, désactivation logique.
  - `/api/annees`, `/api/ues`, `/api/matieres`, `/api/inscriptions`, `/api/reinscriptions`, `/api/affectations`.
  - `/api/notes` : création (brouillon), modification, publication, verrouillage/déverrouillage, `mes-notes` (étudiant, publiées uniquement), `mes-ues` (enseignant).
  - `/api/documents` : certificat de scolarité, relevé de notes, téléchargement PDF (`document_emis.contenu` figé, RG-12).
  - `/api/edt/creneaux` : création avec détection de conflits enseignant/salle/groupe, publication, `mes-creneaux`.
  - `/api/notifications` : `mes-notifications`, marquage comme lu.
  - `/api/health`.
- **Règles métier implémentées** (services dédiés) : RG-01 (inscription unique/année), RG-06 (affectation enseignant/UE), RG-07 (0 ≤ note ≤ 20), RG-08 (brouillon/publiée/verrouillée + historique), RG-09/10 (conflits EDT), RG-11 (isolation des données personnelles), RG-12 (contenu documentaire figé), RG-13 (désactivation logique).
- **Migrations Alembic** : 15 révisions, **une seule tête** `6005fa165404`.
- **Tests** : 17 fichiers, 75 tests, tous verts.

### Base de données (`database/`)
- MCD, dictionnaire des données, catalogue des relations, guide de présentation, viewer HTML interactif, `rapport_alignement.md` (10 écarts identifiés entre `01_schema.sql` et les modèles SQLAlchemy), scripts SQL `01_schema.sql` → `04_donnees_test_fictives.sql`.
- **Divergences majeures documentées** : `role`/`utilisateur_role` vs `utilisateur.role`, `identifiant` vs `username`, `annee_academique.libelle/dates` vs `code/actif`, `resultat` absent des modèles, `coefficient` absent, index partiel d'inscription vs `UNIQUE` totale, trigger SQL de double audit vs historique applicatif, `creneau` normalisé vs `salle`/`groupe` texte, `document_academique` vs `document_emis`.
- **Décision** : ne pas modifier le schéma de production ni les migrations existantes ; toute évolution passera par une nouvelle migration Alembic documentée.

### Frontend (`frontend/`)
- React 19.3, Vite 8.4, Tailwind CSS 4.3, react-router-dom 7.18, oxlint.
- **Authentification simulée** : sélecteur de profil + `localStorage.setItem('role', profil)` ; `Layout.jsx` fait confiance à ce rôle local.
- **Un seul écran réel** : `pages/enseignant/SaisieNotes.jsx`, alimenté par `data/mock.js` (données fictives, aucune persistance).
- **~45 écrans `Placeholder`** générés depuis `data/menus.js` pour les 4 espaces.
- Aucun service API, aucun contexte/hook, aucune bibliothèque de composants UI, aucun test, pas de responsive (sidebar fixe `w-60`), `App.css` est un résidu du template Vite.

## 3. Cartographie des dépendances

```
React (App → Layout → pages) ──(simulation localStorage)──> aucun appel HTTP
                                  │
Backend FastAPI (main → api → services → models → PostgreSQL)
        dependencies.py : JWT → User (rôle en base) → require_roles
        services/notifications_service : notifier_etudiant (appelé par academique/notes/documents)
        services/documents_service → app/documents/pdf.py (ReportLab)
        migrations/env.py → app.core.database.Base + app.models
```

## 4. Anomalies et lacunes prioritaires

| Catégorie | Constat |
|---|---|
| Identité | 43 occurrences de `ScolarNova`/`scolarnova` (README, OpenAPI, config, docker-compose, SQL, docs, UI). Code documentaire historique `SCN` et `SUP'PTIC` à conserver pour compatibilité des numéros existants. |
| Sécurité | Clé JWT par défaut en dur ; pas de CORS configuré ; pas de limitation des tentatives de connexion ; pas de renouvellement ni de révocation de jeton ; rôle lu dans `localStorage` côté client ; `TokenResponse` ne contient que `access_token` et `role`. |
| API | Pas de pagination/recherche/filtre/tri ; pas de réponse uniforme ; pas d'`OPTIONS`/CORS ; pas de journal d'audit des opérations sensibles (seul `note_historique` existe). |
| Autorisation | `GET /api/affectations`, `/api/inscriptions`, `/api/edt/creneaux`, `/api/notes` sont réservés au staff : l'enseignant et l'étudiant ne peuvent pas construire leurs écrans sans nouveaux endpoints **scoppés**. |
| Fonctionnels manquants | Statistiques tableau de bord ; liste des documents (téléchargement seul existe) ; UE/classes/étudiants de l'enseignant ; parcours/inscriptions de l'étudiant ; historique des évaluations ; gestion des comptes utilisateurs (création/activation/rôle) ; recherche globale ; historique d'audit ; export CSV. |
| Qualité | Duplication `services/notification.py` = `services/notifications_service.py` ; `conftest.py` détruit le schéma de la base de test à chaque session (acceptable sur base dédiée) ; README de `develop` remplacé par le README de la branche `backend` lors des fusions ; `frontend/App.css` inutilisé. |
| Base de données | 10 écarts documentés dans `database/rapport_alignement.md` non encore arbitrés ; base de dev contient 2 comptes (`admin`, `scol1`) et 1 étudiant de démonstration `DEMO001` non rattaché. |

## 5. Plan de modifications (phases 2 → 10)

1. **Phase 2 — Renommage** : identité SIGIS (nom, baseline, logo typographique provisoire), métadonnées FastAPI/OpenAPI, `package.json`, `index.html`, docker-compose (conteneurs/services `sigis-*`, en conservant `scolarnova` comme user/db historique pour ne pas casser les données et `.env`), documentation, `.env.example`.
2. **Phase 3 — Architecture & design system Frontend** : dossiers `components/ui`, `layout`, `common`, `features`, `pages`, `services`, `hooks`, `contexts`, `routes`, `utils`, `assets` ; palette marine/royal/blanc/doré/gris ; 20 composants UI accessibles ; layout responsive.
3. **Phase 4 — Authentification réelle & sécurité** : `POST /api/auth/login` + `GET /api/auth/me`, `AuthContext`, routes protégées par le rôle renvoyé par le Backend, déconnexion, gestion 401/expiration ; backend : CORS configurable, limitation des tentatives de connexion, validation de la clé JWT, journal d'audit avec migration Alembic, endpoint `/api/auth/logout` et `/api/auth/refresh` si justifié.
4. **Phase 5 — Espace Administrateur** : `/api/dashboard/stats` (compteurs et répartitions réels), gestion utilisateurs/rôles, référentiel, UE, personnel, emplois du temps, rapports.
5. **Phase 6 — Espace Scolarité** : dossiers étudiants, inscriptions/réinscriptions, vérification, notes/publication, relevés/certificats, historique.
6. **Phase 7 — Espace Enseignant** : UE affectées, classes/étudiants, saisie des notes branchée sur l'API (validation RG-06/RG-07/RG-08), historique, EDT, notifications.
7. **Phase 8 — Espace Étudiant** : profil, parcours, notes publiées, moyennes/résultats, documents PDF, EDT, notifications (isolation stricte RG-11).
8. **Phase 9 — Transversal** : notifications (non lues, historique, catégories), recherche globale scoppée, exports CSV, traçabilité.
9. **Phase 10 — Validation** : tests backend/frontend, parcours fonctionnels complets, vérification des permissions, responsive, documentation finale, README actualisé, rapport des modifications.

## 6. Blocages et hypothèses

- Aucun blocage technique détecté : PostgreSQL 16 est opérationnel via Docker Compose et les 75 tests passent.
- Choix de compatibilité : conserver les identifiants techniques historiques (`scolarnova` pour l'utilisateur/la base PostgreSQL, `SCN` pour la numérotation des documents déjà émis) afin de préserver les données et les tests existants ; le nommage visible et les conteneurs/services adoptent SIGIS.
- Le schéma SQL documenté (`database/sql/01_schema.sql`) reste une référence conceptuelle distincte du schéma Alembic réel ; les écarts seront documentés, non « corrigés » aveuglément.
