# ScolarNova — Guide de contribution (branche `develop`)

Ce README décrit comment travailler sur le dépôt ScolarNova. Il complète le document 4 (workflow GitHub). La branche `develop` est la branche d'intégration : c'est elle qui sert de base à toutes les contributions.

## Branches

| Branche | Rôle | Qui y fusionne |
|---|---|---|
| `main` | Version stable, livrable | Chef de projet, via pull request de release |
| `develop` | Intégration de toutes les fonctionnalités | Tout membre après revue |
| `backend` | Travail backend | Pôle backend, via PR vers `develop` |
| `frontend` | Travail frontend | Pôles frontend, via PR vers `develop` |
| `database` | Travail base de données | Pôles base de données, via PR vers `develop` |
| `feature/*`, `fix/*`, `docs/*` | Fonctionnalité, correction, documentation | Auteur, via PR vers la branche de travail |

Règles de nommage : minuscules, tirets, sans accent. Exemples : `feature/student-management`, `fix/login-validation`, `docs/api-documentation`.

## Cycle de travail

```powershell
# 1. Récupérer les dernières modifications
git checkout develop
git pull origin develop

# 2. Se positionner sur la branche de travail
git checkout backend
git pull origin backend
git merge develop

# 3. Créer une branche de fonctionnalité
git checkout -b feature/authentication

# 4. et 5. Développer puis tester localement
python -m pytest backend/tests

# 6. Ajouter les fichiers voulus (éviter git add -A)
git add backend/app/api/auth.py backend/tests/test_auth.py

# 7. Créer un commit explicite
git commit -m "feat: ajout de l'authentification JWT"

# 8. Pousser la branche
git push -u origin feature/authentication

# 9. Ouvrir une pull request
gh pr create --base backend --title "feat: ajout de l'authentification JWT" --body "Closes #12"

# 10. et 11. Corriger les remarques de revue
git add backend/app/api/auth.py
git commit -m "fix: correction des remarques de revue"
git push

# 12. Fusionner après validation
gh pr merge --squash --delete-branch

# 13. Synchroniser les branches locales
git checkout backend
git pull origin backend
git branch -d feature/authentication
```

> Sous PowerShell 5.1, n'utilisez pas `&&` : écrivez chaque commande sur sa propre ligne.

## Convention des commits

Format : `type: description courte à l'impératif`, en français.

| Type | Usage | Exemple |
|---|---|---|
| `feat` | Nouvelle fonctionnalité | `feat: ajout de l'authentification` |
| `fix` | Correction d'anomalie | `fix: correction de la validation des notes` |
| `docs` | Documentation | `docs: mise à jour de la documentation API` |
| `refactor` | Amélioration sans changement de comportement | `refactor: amélioration de la structure backend` |
| `test` | Ajout ou modification de tests | `test: ajout des tests étudiants` |
| `chore` | Configuration et outillage | `chore: configuration Docker` |

## Pull requests

- Le titre suit la convention de commit.
- Le corps de la PR contient : objet, tests réalisés, migrations (oui/non), captures si interface, et `Closes #numéro`.
- Au moins une approbation d'un membre d'un autre pôle est requise.
- Une modification du schéma impose la relecture du pôle base de données et du backend.
- Une modification d'un contrat API impose la relecture du pôle frontend concerné.

## Migrations Alembic

```powershell
# Créer une migration (relire le fichier généré avant de le commiter)
alembic revision --autogenerate -m "description courte"

# Appliquer les migrations
alembic upgrade head
```

Ne modifiez jamais une migration déjà fusionnée dans `develop` : créez-en une nouvelle.

## Fichiers `.env` et secrets

- Le fichier `.env` n'est jamais versionné (il figure dans `.gitignore`).
- Partez de `.env.example`, qui ne contient aucune valeur réelle.
- Ne poussez jamais de mot de passe, de clé JWT, d'identifiant de base ou de jeton d'accès.
- Vérifiez avant chaque push :

```powershell
git status
git check-ignore -v .env
```

Si un secret a été exposé, il est immédiatement révoqué et remplacé.

## Résolution de conflits

```powershell
git checkout feature/student-management
git fetch origin
git rebase origin/backend
# Résoudre les conflits, puis :
git add chemin/du/fichier
git rebase --continue
git push --force-with-lease
```

`--force-with-lease` n'est autorisé que sur vos branches de fonctionnalité personnelles, jamais sur `develop` ou `main`.

## Protection des branches

- Push direct interdit sur `main` et `develop`.
- Pull request obligatoire, avec au moins une approbation.
- Force push et suppression interdits.

## Points de synchronisation

Les trois pôles (frontend, backend, base de données) se réunissent chaque semaine, environ 30 minutes. Les changements de schéma et de contrat API y sont annoncés.