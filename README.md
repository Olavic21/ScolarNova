# ScolarNova — Backend (branche `backend`)

Cette branche regroupe le travail du pôle backend : API REST FastAPI, règles de gestion, authentification JWT, génération des PDF et migrations de schéma. Elle reçoit les fonctionnalités via des branches `feature/*` et intègre `develop` par pull request.

Le README général du projet se trouve sur la branche `main`, et le guide de contribution sur `develop`.

## Rôle du backend

- Exposer l'API REST consommée par le frontend React (format JSON).
- Appliquer les règles de gestion (RG-01 à RG-14 du cahier des charges).
- Authentifier les utilisateurs par JWT et contrôler l'accès selon le rôle (administrateur, scolarité, enseignant, étudiant).
- Accéder à PostgreSQL via SQLAlchemy et faire évoluer le schéma avec Alembic.
- Générer les documents académiques en PDF avec ReportLab.
- Publier la documentation OpenAPI (Swagger).

## Stack

| Élément | Technologie |
|---|---|
| Framework | FastAPI |
| Validation | Pydantic |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Base de données | PostgreSQL |
| Authentification | JWT |
| PDF | ReportLab |
| Tests | Pytest |
| Conteneur | Docker |

## Structure

```
backend/
├── app/
│   ├── main.py          Point d'entrée FastAPI
│   ├── api/             Routers (endpoints REST)
│   ├── core/            Configuration, sécurité JWT
│   ├── models/          Modèles SQLAlchemy
│   ├── schemas/         Schémas Pydantic
│   ├── services/        Règles de gestion
│   └── documents/       Génération PDF (ReportLab)
├── migrations/          Scripts Alembic
└── tests/               Tests Pytest
```

Règle de dépendance : `api` appelle `services`, `services` appelle `models`. Les routers ne contiennent pas de règle métier.

## Prérequis

- Python 3.11 ou plus récent (version à confirmer par l'équipe)
- PostgreSQL (ou Docker Compose, voir ci-dessous)

## Installation locale

```powershell
cd backend

# Environnement virtuel
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Dépendances (fichier requirements à confirmer)
pip install -r requirements.txt

# Configuration locale
Copy-Item ..\.env.example ..\.env
# Renseigner les variables dans ..\.env (ne jamais versionner ce fichier)
```

Variables attendues (à compléter dans `.env.example`) :

- `DATABASE_URL` : chaîne de connexion PostgreSQL
- `JWT_SECRET_KEY` : clé de signature des jetons (jamais committée)
- `JWT_EXPIRE_MINUTES` : durée de validité du jeton

## Lancer l'API

```powershell
# Depuis backend/
uvicorn app.main:app --reload
```

Documentation interactive : http://localhost:8000/docs (à confirmer)

Ou, pour lancer toute la stack depuis la racine du dépôt :

```powershell
docker compose up --build
```

## Base de données et migrations

```powershell
# Appliquer toutes les migrations
alembic upgrade head

# Créer une migration après une modification des modèles
alembic revision --autogenerate -m "description courte"
```

Règles :

- Relire toute migration générée avant de la commiter : l'autogénération est incomplète.
- Ne jamais modifier une migration déjà fusionnée dans `develop` ; en créer une nouvelle.
- Prévenir le pôle base de données et le frontend de tout changement de schéma.

## Tests

```powershell
python -m pytest tests
```

Les tests utilisent une base PostgreSQL dédiée aux tests, distincte de la base de développement, et des données fictives uniquement.

Niveaux couverts : tests unitaires des règles de gestion, tests d'API (codes de retour et contrôle des rôles), tests des contraintes et des migrations.

## Endpoints principaux

Exemples à affiner, conformes au document d'architecture :

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Connexion, émission d'un JWT |
| GET | `/api/students` | Liste paginée des étudiants |
| POST | `/api/students` | Création d'un étudiant |
| GET | `/api/students/{id}` | Détail d'un étudiant |
| PUT | `/api/students/{id}` | Modification d'un étudiant |
| DELETE | `/api/students/{id}` | Désactivation logique (RG-13) |
| GET | `/api/grades` | Liste des notes selon le rôle |
| POST | `/api/grades` | Saisie d'une note (enseignant affecté à l'UE) |
| GET | `/api/enrollments` | Liste des inscriptions |

## Conventions

- Endpoints au pluriel, en minuscules : `/api/students`.
- Codes d'erreur : 400, 401, 403, 404, 409, 422, 500 ; format d'erreur uniforme.
- Mots de passe hachés (algorithme à valider : bcrypt ou Argon2).
- Aucune requête SQL construite par concaténation : utiliser SQLAlchemy.
- Toute modification d'un endpoint met à jour le contrat OpenAPI exporté dans `docs/`.

## Workflow

Travail sur une branche `feature/*` créée depuis `backend`, puis pull request vers `backend`. Quand la fonctionnalité est stable, `backend` est fusionnée dans `develop` par pull request. Les commits suivent la convention `type: description` (voir le README de `develop`).

Une pull request de backend nécessite au moins une approbation d'un membre d'un autre pôle, et la relecture du pôle base de données si le schéma change.

## Sécurité

- Aucun fichier `.env`, aucune clé JWT ni aucun mot de passe dans le dépôt.
- Si un secret est exposé, il est immédiatement révoqué et remplacé.