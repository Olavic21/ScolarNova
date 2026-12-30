# SIGIS

**Système Intégré de Gestion des Informations Scolaires**

> « L'intelligence au service de la gestion académique. »

SIGIS est une application de gestion universitaire destinée aux établissements d'enseignement supérieur. Elle centralise l'administration des dossiers étudiants, les inscriptions, le référentiel pédagogique, les affectations, les notes, les emplois du temps, les documents officiels et les notifications.

## État du projet

- Backend FastAPI opérationnel avec SQLAlchemy, Alembic et PostgreSQL.
- Frontend React 19, Vite et Tailwind CSS 4 opérationnel.
- Authentification JWT réelle avec contrôle des rôles par le Backend.
- Cinq rôles Backend : administrateur, scolarité, enseignant, étudiant et administratif.
- Quatre espaces principaux dans le Frontend : administrateur, scolarité, enseignant et étudiant.
- Un espace dédié au personnel administratif est également disponible.
- Les données affichées proviennent de l'API. Aucune donnée métier simulée n'est utilisée pour masquer une absence.

## Périmètre fonctionnel

### Administrateur

- Tableau de bord et statistiques réelles.
- Gestion des comptes, rôles et activation des utilisateurs.
- Référentiel pédagogique : cycles, cursus, niveaux, filières, spécialités.
- Gestion des UE, matières, enseignants et personnel.
- Consultations des emplois du temps, rapports et journal d'audit.

### Scolarité

- Gestion des dossiers étudiants.
- Inscriptions et réinscriptions.
- Publication et verrouillage des notes.
- Émission de certificats de scolarité, relevés de notes et attestations de réussite.
- Emplois du temps, historique des opérations et notifications.

### Enseignant

- UE, classes et étudiants associés aux affectations.
- Saisie des notes.
- Consultation de l'historique des évaluations.
- Emploi du temps personnel.
- Notifications.

### Étudiant

- Profil académique.
- Inscriptions et parcours.
- Notes publiées.
- Moyennes et décisions académiques.
- Documents officiels personnels.
- Emploi du temps et notifications.

### Personnel administratif

- Tableau de bord scoppé.
- Consultation des dossiers étudiants.
- Inscriptions.
- Certificats de scolarité.
- Emplois du temps.
- Notifications.

## Architecture

```text
ScolarNova/
├── backend/
│   ├── app/
│   │   ├── api/            Routes FastAPI
│   │   ├── core/           Configuration, base de données, sécurité et autorisations
│   │   ├── models/         Modèles SQLAlchemy
│   │   ├── schemas/        Schémas Pydantic
│   │   ├── services/       Règles métier
│   │   └── documents/      Génération PDF avec ReportLab
│   ├── migrations/         Révisions Alembic
│   ├── scripts/            Création des comptes et export OpenAPI
│   └── tests/              Tests Pytest
├── frontend/
│   └── src/
│       ├── assets/         Ressources visuelles
│       ├── components/     Composants UI, layout et composants communs
│       ├── contexts/       Authentification et notifications toast
│       ├── features/       Modules métier
│       ├── routes/         Protection des routes
│       ├── services/       Client HTTP
│       ├── hooks/          Hooks React
│       └── utils/          Utilitaires
├── database/
│   ├── sql/                Schéma, données, vues et contrôles d'intégrité
│   ├── scripts/            Sauvegarde, restauration et vérification
│   └── rapports            MCD, dictionnaire, relations et écarts
├── docs/                   Audit, rapports et contrat OpenAPI
├── docker-compose.yml      PostgreSQL + API FastAPI
└── .env.example            Modèle de configuration
```

## Technologies

| Couche | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router |
| Backend | Python, FastAPI, SQLAlchemy 2, Pydantic, Alembic |
| Base de données | PostgreSQL 16 |
| Authentification | JWT HS256, bcrypt |
| Documents | ReportLab |
| Tests Backend | Pytest |
| Tests Frontend | Vitest, Testing Library |
| Conteneurisation | Docker Compose |

## Prérequis

- Windows PowerShell.
- Docker Desktop.
- Python 3.11 ou supérieur.
- Node.js 20 ou supérieur.
- PostgreSQL via Docker pour l'environnement standard.

## Configuration

Depuis la racine du dépôt :

```powershell
Copy-Item .env.example .env
```

Configurer au minimum :

- `POSTGRES_PASSWORD`
- `JWT_SECRET_KEY`
- `CORS_ORIGINS`
- `DATABASE_URL`
- `TEST_DATABASE_URL`
- `VITE_API_BASE_URL`

`JWT_SECRET_KEY` doit contenir au moins 32 caractères.

Ne jamais committer le fichier `.env`.

## Démarrage avec Docker

```powershell
docker compose up --build
```

Après le démarrage :

- API : <http://127.0.0.1:8000>
- Documentation Swagger : <http://127.0.0.1:8000/docs>
- Documentation ReDoc : <http://127.0.0.1:8000/redoc>
- Contrat OpenAPI exporté : [docs/openapi.json](docs/openapi.json)
- PostgreSQL : `127.0.0.1:5433`

Docker Compose fournit PostgreSQL et FastAPI. Le Frontend doit être lancé séparément avec Vite.

## Démarrage du Backend en local

```powershell
cd backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

La racine de l'API est `http://127.0.0.1:8000`.

## Démarrage du Frontend

```powershell
cd frontend
npm install
npm run dev
```

Application : <http://127.0.0.1:5173>

## Comptes de démarrage

Depuis `backend/` :

```powershell
$env:ADMIN_USERNAME="admin"
$env:ADMIN_PASSWORD="Changer-ce-mot-de-passe-123!"
..\.venv\Scripts\python.exe scripts/create_admin.py
```

Pour créer un autre rôle :

```powershell
..\.venv\Scripts\python.exe scripts/create_user.py scol1 "Changer-ce-mot-de-passe-123!" --role scolarite
```

Rôles disponibles :

- `administrateur`
- `scolarite`
- `enseignant`
- `etudiant`
- `administratif`

Le frontend obtient le rôle avec `GET /api/auth/me`. Il ne consulte pas un rôle placé dans `localStorage`.

## Authentification et sécurité

- `POST /api/auth/login` vérifie les identifiants et retourne un JWT.
- `GET /api/auth/me` retourne le profil réellement associé au jeton.
- `POST /api/auth/refresh` renouvelle le jeton de session.
- `POST /api/auth/logout` révoque le jeton actuel côté Backend.
- Les droits sont vérifiés sur les routes FastAPI selon les rôles.
- Les ressources personnelles sont également vérifiées côté services.
- Les tentatives de connexion sont limitées.
- CORS est configurable avec `CORS_ORIGINS`.
- Les mots de passe sont hachés avec bcrypt.
- Le jeton est conservé dans `sessionStorage` par défaut ; `localStorage` est utilisé uniquement si l'utilisateur choisit « Se souvenir de moi ».

### Portails et création des comptes

- Le portail de gestion accepte les rôles administrateur, scolarité, enseignant et administratif.
- Le portail étudiant accepte uniquement le rôle étudiant.
- Seul un administrateur peut créer des comptes de gestion depuis « Comptes et rôles ».
- Les comptes étudiants sont créés par l'administration ou la scolarité depuis un dossier étudiant. Le compte est lié à la fiche et ne peut pas être créé comme utilisateur étudiant isolé.
- Un dossier étudiant existant sans compte peut recevoir un accès depuis son écran « Détail ». Le mot de passe initial doit être transmis par un canal sécurisé.
- L'état vérifié des comptes présents avant le dataset est documenté dans [docs/ui_auth_audit_v2.md](docs/ui_auth_audit_v2.md). Aucun mot de passe n'y est publié.

## Base de données et migrations

Les identifiants PostgreSQL historiques `scolarnova`, la base `scolarnova` et le volume sont conservés afin de ne pas casser les données existantes.

Appliquer les migrations :

```powershell
cd backend
..\.venv\Scripts\python.exe -m alembic upgrade head
```

Afficher la révision active :

```powershell
..\.venv\Scripts\python.exe -m alembic current
```

La migration finale actuelle est `b7d8e9f0a1b2`.

La convergence entre les scripts SQL de `database/sql/` et les modèles SQLAlchemy n'est pas totalement arbitré. Les écarts sont documentés dans [database/rapport_alignement.md](database/rapport_alignement.md). Aucune modification directe du schéma de production ne remplace une migration Alembic.

## API principale

| Domaine | Exemples d'endpoints |
|---|---|
| Santé | `GET /api/health` |
| Authentification | `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/refresh`, `POST /api/auth/logout` |
| Utilisateurs | `GET /api/users`, `POST /api/users`, `PATCH /api/users/{id}` |
| Référentiel | `GET /api/referentiel/arbre`, cycles, cursus, niveaux, filières et spécialités |
| Personnes | `POST/GET /api/etudiants`, `POST /api/etudiants/avec-compte`, `POST /api/etudiants/{id}/compte`, `/api/enseignants`, `/api/personnel` |
| Académique | Années, UE, matières, inscriptions, réinscriptions et affectations |
| Notes | Saisie, modification, historique, publication, verrouillage et consultation personnelle |
| Documents | Certificats, relevés, attestations et téléchargement PDF |
| Emploi du temps | Créneaux, conflits, publication et créneaux personnels |
| Notifications | Notifications personnelles, statistiques, lecture et lecture globale |
| Dashboard | `GET /api/dashboard/stats` |
| Recherche | `GET /api/recherche?q=...` |
| Audit | `GET /api/audit` |

La liste exhaustive est disponible dans [docs/openapi.json](docs/openapi.json) ou sur `/docs`.

## Documents officiels

SIGIS peut produire :

- Certificats de scolarité.
- Relevés de notes.
- Attestations de réussite.

Le contenu des documents est figé lors de l'émission. Les attestations sont calculées à partir des notes publiées ou verrouillées. Une moyenne pondérée par les coefficients des UE est calculée ; une moyenne supérieure ou égale à 10/20 permet la décision « Admis ».

Les PDF sont téléchargés avec ReportLab.

## Import des étudiants

L'import Excel est disponible depuis l'écran des dossiers étudiants.

Format attendu :

| Colonne | Obligatoire |
|---|---|
| matricule | Oui |
| nom | Oui |
| prenom | Oui |
| email | Non |
| promotion | Non |

Le fichier doit être au format `.xlsx`. Les lignes incomplètes sont rejetées et les matricules déjà existants sont ignorés.

## Tests

Backend :

```powershell
cd backend
..\.venv\Scripts\python.exe -m pytest tests -q
```

La suite Backend utilise exclusivement `scolarnova_test`, distincte de la base de développement.

Frontend :

```powershell
cd frontend
npm test
npm run build
npm run lint
```

## Sauvegarde et restauration

Les scripts PowerShell sont situés dans [database/scripts/](database/scripts/).

```powershell
.\database\scripts\backup_restore.ps1 -Action backup -OutFile ".\database\backup\sigis.dump"
.\database\scripts\backup_restore.ps1 -Action restore -File ".\database\backup\sigis.dump"
.\database\scripts\backup_restore.ps1 -Action verify
```

Toujours sauvegarder avant une restauration ou une migration structurante.

## Structure Frontend

```text
frontend/src/
├── components/ui/        Boutons, champs, tableaux, modales, statuts
├── components/layout/    Sidebar, header et mise en page
├── components/common/    Logo, cartes et titres de page
├── features/             Modules métier
├── contexts/             Authentification et toasts
├── services/             Client API
├── routes/               Routes protégées
├── hooks/                Hooks réutilisables
└── utils/                Formatage et exports
```

Le logo actuel est provisoire et peut être remplacé sans modifier les contrats API.

## Fonctionnalités encore à approfondir

- Persistance distribuée de la révocation des JWT pour les déploiements multi-instances.
- Remplacement éventuel du Bearer par des cookies HttpOnly avec CSRF adapté.
- Notifications temps réel par WebSocket si le besoin métier justifie cette complexité.
- Arbitrage de `inscription.filiere_id`, des semestres et des écarts SQL/SQLAlchemy restants.
- Extension des tests Frontend aux parcours complets de navigation et d'authentification.

## Documentation complémentaire

- [Audit initial](docs/audit_phase1.md)
- [Rapport des modifications](docs/rapport_modifications.md)
- [Documentation de la base](database/README.md)
- [Dictionnaire des données](database/dictionnaire_donnees.md)
- [Rapport d'alignement SQL/SQLAlchemy](database/rapport_alignement.md)
- [Documentation du Frontend](frontend/README.md)
- [Audit du dataset institutionnel](docs/dataset_audit_v2.md)
- [Rapport d'intégration du dataset](docs/dataset_integration_report_v2.md)

## Développement

Avant de modifier le schéma ou une règle métier :

1. Vérifier l'état Git.
2. Consulter les migrations Alembic existantes.
3. Ajouter ou adapter les tests.
4. Appliquer les migrations sur une base dédiée.
5. Vérifier les tests Backend.
6. Vérifier le build, le lint et les tests Frontend.
7. Mettre à jour la documentation concernée.
