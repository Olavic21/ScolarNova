# Rapport d'intégration du dataset SIGIS_DATASET_V2

Date : 29 décembre 2026

## Résumé

L'intégration a été réalisée en mode sécurisé : aucune donnée existante n'a été supprimée, aucun compte utilisateur réel n'a été modifié et aucun mot de passe fictif n'a été créé.

Le script d'import est :

- [backend/scripts/import_sigis_dataset.py](../backend/scripts/import_sigis_dataset.py)

Le rapport machine généré est :

- [docs/dataset_import_report_v2.json](dataset_import_report_v2.json)

L'audit précédent et la matrice de correspondance sont disponibles dans :

- [docs/dataset_audit_v2.md](dataset_audit_v2.md)

## Import effectué

| Table | Comptage final | Nature |
|---|---:|---|
| `institution` | 1 | SUP'PTIC |
| `source_institutionnelle` | 9 | Sources du dataset |
| `semestre` | 2 | S1, S2 |
| `cycle` | 3 | Cycles dataset |
| `cursus` | 3 | Cursus structurés |
| `niveau` | 4 | N1, N2, M1 et niveau INIT |
| `filiere` | 6 | ITT, IPT, IT, APT, TT, CPT |
| `annee_academique` | 3 | 2024-2025, 2025-2026, 2026-2027 |
| `salle` | 8 | Salles démo |
| `actualite` | 2 | Actualités institutionnelles |
| `document_institutionnel` | 7 | Documents et décisions |
| `etudiant` | 85 | 84 dataset + `DEMO001` |
| `enseignant` | 8 | Fictifs, `DEMO-ENS-*` |
| `unite_enseignement` | 36 | UE démo |
| `inscription` | 125 | Parcours fictifs |
| `affectation` | 36 | Enseignant -> UE |
| `note` | 504 | Notes démo publiées |
| `resultat` | 168 | Résultats semestriels |
| `creneau` | 36 | Emplois du temps |
| `notification` | 420 | Notifications distribuées |

Le compte existant `DEMO001` n'a pas été modifié. Il reste distinct des 84 étudiants fictifs du dataset.
Le compte `sigis_etudiant` est lié à `ETU-001` / `DEMO-SYN-00001` sans modification de mot de passe.

## Vérification PostgreSQL

| Table | Comptage final |
|---|---:|
| `utilisateur` | 97 |
| `etudiant` | 85 |
| `enseignant` | 8 |
| `institution` | 1 |
| `cycle` | 3 |
| `cursus` | 3 |
| `niveau` | 4 |
| `filiere` | 6 |
| `annee_academique` | 3 |
| `inscription` | 125 |
| `unite_enseignement` | 36 |
| `note` | 504 |
| `resultat` | 168 |
| `creneau` | 36 |
| `notification` | 420 |
| `personnel_administratif` | 0 |

Tous les utilisateurs existants ont conservé leur identité et leur rôle.
Aucun matricule `DEMO-SYN-*` n'était lié à un compte utilisateur.

## Réexécution

Une seconde exécution de l'importateur avec `--apply` a produit :

- 0 nouvelle ligne.
- Toutes les lignes déjà présentes reconnues comme existantes.
- 0 rejet sur les entités actuellement compatibles.
- Aucun nouveau compte démo créé.
- Aucune suppression des données institutionnelles ou fictives.

## Rejets

La spécialité officielle non documentée n'a pas été créée.
Les fichiers de départements et services sont vides et n'ajoutent aucune ligne.
Les identifiants réels de personnel administratif sont absents et n'ont pas été inventés.

## Tests

- Backend : **86 tests réussis**.
- Frontend : build Vite réussi.
- Nouveau test d'import : première exécution, réexécution, comptages fictifs et absence de comptes créés.
- Import réel : idempotence vérifiée par une seconde exécution PostgreSQL.

## Données visibles

Les écrans déjà alimentés par l'API peuvent afficher :

- 84 étudiants fictifs dans les dossiers étudiants.
- 8 enseignants fictifs dans la gestion des enseignants.
- 1 cycle confirmé dans le référentiel.
- 2 années académiques confirmées.
- Les compteurs administrateur peuvent désormais compter les fiches importées.

Les inscriptions, UE, notes, résultats, emplois du temps et notifications démo ne sont pas préchargés afin de préserver l'intégrité du modèle actuel.

## Utilisation

Mode sans écriture :

```powershell
cd backend
$env:PYTHONPATH="."
..\.venv\Scripts\python.exe scripts/import_sigis_dataset.py "<chemin-dataset>"
```

Import réel :

```powershell
cd backend
$env:PYTHONPATH="."
..\.venv\Scripts\python.exe scripts/import_sigis_dataset.py "<chemin-dataset>" --apply
```

Sans `--apply`, aucune donnée n'est écrite.
