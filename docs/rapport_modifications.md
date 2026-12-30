# Rapport des modifications — Transformation ScolarNova → SIGIS

Branche : `develop` (alignée sur `origin/develop` commit `75506a0` avant modifications).
Date : 29 décembre 2026.

## Synthèse

| Phase | Résultat | Vérification |
|---|---|---|
| 1. Audit | Rapport complet `docs/audit_phase1.md`, récupération des 25 commits d'équipe, protection de `.env` et des caches | 75 tests backend verts (référence) |
| 2. Renommage | Identité SIGIS partout (hors identifiants techniques historiques) | `grep` : plus aucune référence `ScolarNova` dans le code actif ; OpenAPI régénéré |
| 3. Architecture & design system | 19 composants UI, layout responsive, palette marine/royal/doré, logo provisoire | `npm run build` OK, `npm run lint` 0 erreur |
| 4. Authentification & sécurité | Login réel, refresh, logout avec révocation, limitation des tentatives, CORS, validation JWT, audit | 84 tests backend verts, connexion vérifiée dans le navigateur |
| 5. Administrateur | Tableau de bord sur statistiques réelles, comptes/rôles, référentiel, UE/matières, enseignants/personnel, EDT, rapports, journal | Navigation vérifiée en navigateur (0 erreur console) |
| 6. Scolarité | Dossiers, inscriptions/réinscriptions, publication & verrouillage des notes, documents PDF, EDT, journal | Tests de parcours fonctionnel complets |
| 7. Enseignant | Vue scoppée UE/classes/étudiants, saisie réelle des notes (RG-06/07/08), historique, EDT | Tests d'autorisation et de saisie |
| 8. Étudiant | Profil, parcours, notes publiées, moyennes, documents PDF, EDT, notifications (RG-11) | Tests d'isolation entre étudiants |
| 9. Transversal | Recherche globale scoppée, notifications catégorisées, exports CSV, journal d'audit, sauvegarde/restauration et contrôles d'intégrité | `verify` : 0 anomalie ; backup `pg_dump` vérifié |
| 10. Validation | Suite complète, migrations Alembic testées upgrade/downgrade/upgrade, build/lint/tests frontend | **85 tests Backend**, **1 test Frontend**, migration `b7d8e9f0a1b2` (head) |

## Détail par phase

### Phase 1 — Audit
- `docs/audit_phase1.md` : inventaire, cartographie des dépendances, 10 écarts SQL/SQLAlchemy, anomalies et plan.
- Fast-forward de `develop` vers `origin/develop` : récupération du travail des 5 membres sans modifier les autres branches ni `.env`.

### Phase 2 — Renommage
- Modifiés : `README.md`, `docker-compose.yml`, `.env.example`, `backend/app/main.py`, `backend/app/core/config.py`, `backend/app/documents/pdf.py`, `docs/openapi.json`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/index.html`, `frontend/public/favicon.svg`, `frontend/README.md`, `database/**` (README, MCD, dictionnaire, relations, viewer HTML, rapport d'alignement,SQL), commentaires SQL.
- **Choix de compatibilité** : `scolarnova` (utilisateur/base PostgreSQL), volume `scolarnova_pgdata`, code `SCN` de numérotation des documents et `SUP'PTIC` sont conservés pour ne pas casser les données existantes ni les documents émis. Les conteneurs s'appellent `sigis-db` et `sigis-backend`, l'API s'intitule `SIGIS API`.
- Logo typographique provisoire : `frontend/src/assets/images/sigis-logo.svg` (remplaçable).

### Phase 3 — Architecture Frontend & Design system
- Créés : `frontend/src/components/ui/` (Button, Input, Select, Textarea, Modal, Badge, DataTable, Pagination, SearchBar, Dropdown, Tabs, StatCard, Breadcrumb, LoadingSpinner, Skeleton, EmptyState, ErrorState, ConfirmDialog, NotificationToast + barrel), `components/layout/` (AppLayout, Sidebar, Header), `components/common/` (Logo, PageHeader, Card), `hooks/` (useApi, useDebounce), `utils/format.js`, `assets/images/sigis-logo.svg`.
- `frontend/src/index.css` : tokens Tailwind 4 SIGIS (marine `#102A4C`, royal `#1D4ED8`, doré `#C8A24A`, neutres), animations discrètes, focus visible.
- `frontend/src/data/menus.js` : menus groupés par section, tous les chemins historiques conservés.
- Anciens composants `Bouton.jsx`, `Carte.jsx`, `PageHeader.jsx`, `pages/enseignant/SaisieNotes.jsx` conservés comme wrappers de compatibilité.
- Supprimés avec justification : `data/mock.js` (données simulées remplacées par l'API) et `App.css` (résidu inutilisé du template Vite).

### Phase 4 — Authentification & sécurité Backend
- `backend/app/core/config.py` : `cors_origins`, validation `JWT_SECRET_KEY >= 32` caractères, port par défaut 5433 aligné sur Docker Compose.
- `backend/app/main.py` : `CORSMiddleware` configurable, métadonnées OpenAPI SIGIS,.version 1.0.0.
- `backend/app/core/security.py` : `jti` dans le JWT, révocation (`revoke_token`), `token_expiration`.
- `backend/app/core/rate_limit.py` : limitation à 5 échecs / 5 min par (IP, identifiant) → 429.
- `backend/app/api/auth.py` : `POST /login` (avec limitation), `GET /me`, `POST /refresh`, `POST /logout` (révocation serveur), `expires_at` dans la réponse (champ additif).
- `backend/app/api/users.py` : création/modification des comptes (admin), matrice des rôles/permissions, pagination (`/users/pages`).
- `backend/app/core/pagination.py` : pagination générique réutilisable.
- Frontend : `services/api.js` (client Bearer, 401 → refresh), `contexts/AuthContext.jsx` (rôle issu exclusivement de `/api/auth/me`), `routes/ProtectedRoute.jsx`, `features/authentication/LoginPage.jsx` (suppression du sélecteur de profil et de `localStorage.role`).

### Phases 5 → 8 — Quatre espaces métier
Endpoints backend **additifs** (aucun contrat existant cassé) :
- `GET /api/dashboard/stats` (`services/dashboard_service.py`) : compteurs, répartitions par niveau/cursus/filière/cycle, statistiques académiques, activités récentes, adaptés au rôle.
- `GET /api/enseignant/ues`, `/classes`, `/etudiants` (`api/enseignant.py`) : périmètre strict des affectations.
- `GET /api/documents`, `GET /api/profil`, `GET /api/inscriptions/mes-inscriptions`, `GET /api/etudiants/{id}/inscriptions`, `GET /api/matieres`, `GET /api/notes/historique`.
- `GET /api/notifications/stats`, `POST /api/notifications/tout-lire`, `categorie` sur `Notification`.
- `GET /api/recherche?q=` : recherche globale scoppée par rôle.
- `GET /api/audit` : journal paginé et filtrable.

Traçabilité (`backend/app/models/audit.py`, `services/audit_service.py`, migration `a1b2c3d4e5f6`) : création/modification/désactivation de fiche, liaison de compte, inscription/réinscription, affectation, saisie/modification/publication/verrouillage de note, émission de document, publication de créneau, création/modification de compte — avec auteur et horodatage.

Écrans frontend (tous branchés sur l'API, aucun chiffre inventé) : `features/dashboard`, `notifications`, `audit`, `referentiel` (ReferentielPage, UeMatierePage), `utilisateurs`, `etudiants` (EtudiantsPage, MonDossierPage), `personnes`, `enseignants` (MonEspacePage), `inscriptions`, `notes` (GestionNotesPage, SaisieNotesPage, ConsultationNotesPage), `emploi-du-temps`, `documents`, `administrateur/RapportsPage`. `App.jsx` route les 4 espaces via `ProtectedRoute`.

### Phase 9 — Transversal & base de données
- `backend/migrations/versions/a1b2c3d4e5f6_sigis_audit_et_categories.py` : migration additive (table `journal_operation` + `notification.categorie`), testée `upgrade head`, `downgrade -1`, `upgrade head` sur la base de développement (données préservées).
- `backend/.dockerignore` et `PYTHONPATH=/app` dans `backend/Dockerfile` : correction du build Docker et des scripts de création de comptes.
- `database/sql/05_tests_integrite.sql` et `database/scripts/backup_restore.ps1` (backup/restore/verify compatibles PowerShell 5.1).
- Suppression du duplicat `backend/app/services/notification.py` (identique à `notifications_service.py`, aucun import).

## Tests exécutés et résultats

| Commande | Résultat |
|---|---|
| `cd backend; ..\.venv\Scripts\python.exe -m pytest tests -q` | **85 passed** (PostgreSQL 16, base `scolarnova_test`) |
| `cd backend; ..\.venv\Scripts\alembic.exe upgrade head` / `downgrade b7d8e9f0a1b2` / `upgrade head` / `current` | `b7d8e9f0a1b2 (head)`, cycle downgrade/upgrade vérifié |
| `cd frontend; npm run build` | Build réussi (77 modules, 0 erreur) |
| `cd frontend; npm run lint` | 0 erreur (avertissements React Compiler sur les chargements asynchrones) |
| `.\database\scripts\backup_restore.ps1 -Action verify` | 0 anomalie sur 7 contrôles d'intégrité |
| `.\database\scripts\backup_restore.ps1 -Action backup -OutFile ...` | Dump `pg_dump` généré (64 Ko) |
| Navigateur : connexion `sigis_admin`, tableau de bord, comptes/rôles, journal, création étudiant, menu mobile, tentative d'accès `/scolarite` avec rôle admin | Redirection vers l'espace autorisé, données réelles affichées, **0 erreur console** |

Nouveaux tests : `backend/tests/test_sigis_phases.py` (9 tests) couvrant le parcours fonctionnel complet (connexion → étudiant → inscription → saisie → publication → notes étudiant → PDF), les statistiques réelles, le scopage des espaces, la recherche globale, l'audit, la gestion des comptes, refresh/logout/limitation, notifications et documents.

## Problèmes corrigés

- Branche locale `develop` désynchronisée de 25 commits (récupération sans écraser les fichiers non versionnés).
- Authentification simulée et rôle falsifiable dans `localStorage` → supprimés.
- Données fictives de `SaisieNotes.jsx` → remplacées par l'API réelle.
- `GROUP BY` incomplet sur la répartition par filière (détecté par les tests).
- Double erreur `/api/documents` pour un compte étudiant sans fiche → liste vide.
- Build Docker qui ignorait `scripts/` (contexte pollué par les caches `.pyc`) → `.dockerignore` + `PYTHONPATH`.
- Conflit de port/volume lors du renommage du projet Compose → nom de projet conservé, conteneurs renommés, volume `scolarnova_pgdata` préservé.
- Résolution IPv6 `localhost` → `127.0.0.1` pour l'API en local sous Windows/Docker.

## Fonctionnalités terminées

Renommage SIGIS ; design system & 19 composants UI ; layout responsive ; authentification réelle + refresh/logout/limitation ; 4 espaces métier ; statistiques réelles ; gestion des comptes et rôles ; référentiel pédagogique ; dossiers étudiants/enseignants/personnel ; inscriptions et réinscriptions ; saisie, publication, verrouillage et historique des notes ; emplois du temps avec conflits ; certificats et relevés PDF ; notifications catégorisées ; recherche globale scoppée ; exports CSV ; journal d'audit ; contrôles d'intégrité et sauvegarde/restauration.

## Fonctionnalités restant à développer
Finalisation ajoutée le 29 décembre 2026 :

1. **Attestations de réussite** : implémentées avec résultats persistés, seuil de 10/20, PDF officiel et audit.
2. **Import Excel des étudiants** : implémenté en `.xlsx` sans dépendance externe, avec validation des colonnes, doublons ignorés et journal d'import.
3. **Espace « administratif » dédié** : ajouté au frontend et au dashboard backend.
4. **Coefficient des UE** : ajouté au modèle, au schéma API, au référentiel frontend et à la migration Alembic.

Éléments encore à arbitrer opérationnellement :

1. **WebSocket temps réel pour les notifications** : non nécessaire avec le pollage actuel au chargement et le badge non lu.
2. **Renouvellement transparent par cookie HttpOnly** : l'architecture actuelle utilise un Bearer JWT en `sessionStorage` ; la révocation doit être persistée (Redis/table) pour un déploiement multi-instances.
3. **Arbitrages SQL/SQLAlchemy** : `inscription.filiere_id` reste à arbitrer; les écarts documentés dans `database/rapport_alignement.md` doivent être validés avec les pôles BD/Backend.

## Commandes de démarrage

```powershell
# 1. Configuration
Copy-Item .env.example .env
# Renseigner POSTGRES_PASSWORD et JWT_SECRET_KEY (>= 32 caractères)

# 2. Base + API (Docker Compose)
docker compose up --build
# API : http://127.0.0.1:8000  ·  Docs : http://127.0.0.1:8000/docs

# 3. Appliquer les migrations si nécessaire
cd backend
..\.venv\Scripts\alembic.exe upgrade head

# 4. Créer un compte (exemple administrateur)
$env:ADMIN_USERNAME="admin"; $env:ADMIN_PASSWORD="Changeme123!"
..\.venv\Scripts\python.exe scripts/create_admin.py
cd ..

# 5. Frontend
cd frontend
npm install
npm run dev
# Application : http://127.0.0.1:5173

# 6. Tests & qualité
cd ..\backend
..\.venv\Scripts\python.exe -m pytest tests -q
cd ..\frontend
npm run build
npm run lint
```
