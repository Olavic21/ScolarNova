# ScolarNova

> « Le campus connecté, la gestion simplifiée. »

ScolarNova est une application web de gestion de la scolarité et des activités académiques, destinée à une grande école camerounaise et prenant comme référence l'organisation pédagogique de SUP'PTIC.

Elle centralise :

- la gestion des étudiants, des enseignants et du personnel administratif ;
- la gestion des cycles, cursus, niveaux, filières et spécialités ;
- les inscriptions et réinscriptions ;
- les unités d'enseignement (UE) et les matières ;
- les notes et les résultats ;
- les emplois du temps ;
- la génération de documents académiques en PDF.

> Cette branche `main` contient la version stable. Le développement se fait sur `develop` (voir le README de `develop`).

## Stack technique

| Couche | Technologie |
|---|---|
| Frontend | React, Tailwind CSS |
| Backend | Python, FastAPI |
| Base de données | PostgreSQL, SQLAlchemy, Alembic |
| Validation | Pydantic |
| Authentification | JWT |
| Documents PDF | ReportLab |
| Tests backend | Pytest |
| Conteneurisation | Docker, Docker Compose |
| Documentation API | Swagger / OpenAPI |

## Structure du dépôt

```
ScolarNova/
├── frontend/       Application React
├── backend/        Application FastAPI, tests Pytest, migrations Alembic
├── database/       Modèle conceptuel et scripts SQL de référence
├── docs/           Documentation du projet
├── scripts/        Scripts utilitaires
├── docker/         Dockerfiles et configurations
├── .github/        Modèles d'issues et de pull requests
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Installation et lancement

### Prérequis

- Git
- Docker et Docker Compose

### Étapes

```powershell
git clone https://github.com/olavic21/ScolarNova.git
cd ScolarNova

# Créer le fichier de configuration local à partir du modèle
Copy-Item .env.example .env
# Puis renseigner les valeurs dans .env (ne jamais versionner ce fichier)

# Lancer l'ensemble des services
docker compose up --build
```

Une fois les services démarrés :

- Interface web : http://localhost:3000 (à confirmer)
- Documentation API (Swagger) : http://localhost:8000/docs (à confirmer)

## Documentation

Les documents de référence sont dans le dossier `docs/` :

1. Cahier des charges fonctionnel et technique
2. Architecture technique et logicielle
3. Roadmap et planification
4. Workflow GitHub et conventions de collaboration

## Équipe

Projet académique réalisé par une équipe de 5 membres :

- 1 chef de projet et développeur backend ;
- 2 membres responsables de la base de données ;
- 2 membres responsables du frontend.

## Licence

À définir par l'équipe.