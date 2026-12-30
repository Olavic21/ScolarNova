# Base de données SIGIS (`database/`)

Ce dossier rassemble les livrables de modélisation conceptuelle et logique, le dictionnaire des données, les spécifications de relations, l'analyse d'alignement avec le backend et les scripts SQL de référence du projet **SIGIS** (SUP'PTIC).

## Structure du dossier

| Fichier | Rôle | Responsable |
|---|---|---|
| [`mcd.md`](./mcd.md) | Modèle Conceptuel des Données (MCD), entités, diagrammes ER et couverture des règles `RG-01` à `RG-14` | BD 1 (Membre 2) |
| [`relations.md`](./relations.md) | Catalogue complet des associations, cardinalités Merise/UML et passage au MLD | BD 1 (Membre 2) |
| [`dictionnaire_donnees.md`](./dictionnaire_donnees.md) | Dictionnaire exhaustif des données (domaines, types, contraintes, valeurs par défaut, règles métier) | BD 1 (Membre 2) |
| [`rapport_alignement.md`](./rapport_alignement.md) | Analyse d'alignement entre le MCD, le script `01_schema.sql` (BD 2) et les modèles SQLAlchemy (`backend`) | BD 1 (Membre 2) |
| [`mcd_viewer.html`](./mcd_viewer.html) | Visualiseur interactif (schéma SVG, entités, relations, dictionnaire, règles RG) | BD 1 (Membre 2) |
| [`guide_presentation_bd1.md`](./guide_presentation_bd1.md) | Guide d'explication et questions/réponses pour la soutenance BD 1 | BD 1 (Membre 2) |
| [`sql/03_vues_et_coherence.sql`](./sql/03_vues_et_coherence.sql) | Vues analytiques, fonction de calcul des résultats et requêtes de vérification des règles `RG-01` à `RG-14` | BD 1 (Membre 2) |
| [`sql/04_donnees_test_fictives.sql`](./sql/04_donnees_test_fictives.sql) | Jeu de données fictives de démonstration et de test (`H-03`) | BD 1 (Membre 2) |
| [`sql/05_tests_integrite.sql`](./sql/05_tests_integrite.sql) | Contrôles d'intégrité en lecture seule (doublons, bornes, orphelins, liaisons) | SIGIS |
| [`scripts/backup_restore.ps1`](./scripts/backup_restore.ps1) | Sauvegarde (`pg_dump`), restauration (`pg_restore`) et vérification d'intégrité | SIGIS |

> **Note de synchronisation** : Les scripts DDL initiaux (`01_schema.sql` et `02_seed.sql`) produits par le pôle BD 2 vivent actuellement sur la branche `feature/database-schema`, tandis que les modèles SQLAlchemy et migrations Alembic vivent sur `backend`. Le fichier [`rapport_alignement.md`](./rapport_alignement.md) recense les écarts à arbitrer en réunion des trois pôles avant la fusion finale dans `develop`.
