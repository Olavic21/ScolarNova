# Guide d'Explication et de Soutenance — Pôle BD 1 (Julie)

Ce document résume **tout ce qui a été réalisé pour la partie BD 1 (Membre 2)** et t'explique chaque choix de conception afin que tu puisses le présenter facilement à ton groupe et à l'enseignant.

---

## 1. Ton périmètre exact dans l'équipe (Document 3)

| Pôle | Responsable | Ce qu'il produit |
|---|---|---|
| **Membre 1 (Chef de projet / Backend)** | `Olavic21` | API FastAPI, JWT, migrations Alembic, PDF ReportLab, Docker (`origin/backend`) |
| **Membre 2 (BD 1 — Toi)** | Julie | **MCD (entités + diagramme), dictionnaire des données, relations & cardinalités, contrôle métier & consolidation résultats** |
| **Membre 3 (BD 2)** | `kodaxavier0-bit` | Schéma SQL PostgreSQL (`01_schema.sql`), données initiales (`02_seed.sql`) |
| **Membre 4 (FE 1)** & **Membre 5 (FE 2)** | Frontend | Écrans React + Tailwind CSS (`origin/frontend`) |

---

## 2. Explication simple de chaque fichier livré dans `database/`

1. **`database/mcd.md` — Le Modèle Conceptuel des Données (MCD)**  
   C'est le plan d'architecture des données avant même d'écrire du SQL. Il regroupe **24 entités** en **7 domaines** (*Identité & Accès*, *Scolarité*, *Pédagogie*, *Inscriptions & Affectations*, *Évaluation & Résultats*, *Planning*, *Documents & Notifications*) et prouve que toutes les règles `RG-01` à `RG-14` du cahier des charges sont respectées.

2. **`database/relations.md` — Les Relations et le passage MCD → MLD**  
   Il décrit les **37 relations** entre les entités (avec les cardinalités Merise `0,1`, `1,1`, `0,n`, `1,n`) et explique comment elles deviennent des clés étrangères (`FK`) ou des tables d'association (`utilisateur_role`, `affectation`).

3. **`database/dictionnaire_donnees.md` — Le Dictionnaire de Données**  
   C'est le tableau de référence de chaque colonne : son nom, son type PostgreSQL (`SERIAL`, `VARCHAR`, `NUMERIC(4,2)`, `BOOLEAN`, `TIMESTAMPTZ`, `JSON`), si elle peut être `NULL`, sa valeur par défaut, ses contraintes (`PK`, `FK`, `UNIQUE`, `CHECK`) et son sens métier.

4. **`database/rapport_alignement.md` — Le Rapport d'Alignement BD ↔ Backend**  
   En comparant `01_schema.sql` (fait par BD 2) et `backend/app/models/` (fait par le Chef de projet), on observe **10 différences** (ex. table `resultat` absente du backend, `coefficient` absent de `unite_enseignement` côté backend, colonnes d'état civil ajoutées sur `etudiant` côté backend, `document_emis` vs `document_academique`). Ce rapport sert à arbitrer ces points en réunion de synchronisation.

5. **`database/sql/03_vues_et_coherence.sql` — Vues, Calcul des résultats & Tests RG**  
   - **Vues prêtes à l'emploi** : `v_notes_publiees` (respecte `RG-11`), `v_moyennes_inscriptions` (moyenne pondérée par coefficient), `v_emploi_du_temps_publie` (`FON-14`).
   - **Fonction `fn_calculer_resultats_inscription`** : calcule et enregistre les résultats par UE et la moyenne générale dans `resultat` (`Phase 4`).
   - **Requêtes de vérification** : permettent de vérifier automatiquement qu'il n'y a aucune anomalie sur `RG-01`, `RG-02`, `RG-04`, `RG-06`, `RG-07`, `RG-09` et `RG-10`.

6. **`database/sql/04_donnees_test_fictives.sql` — Jeu d'essai fictif (`H-03`)**  
   Complète `02_seed.sql` (qui n'avait que les cycles/cursus/niveaux) avec des utilisateurs, étudiants, enseignants, UE, matières, inscriptions, affectations, notes, salles, groupes, créneaux, notifications et documents fictifs pour tester toute la base.

7. **`database/mcd_viewer.html` — Le Visualiseur Interactif**  
   Un fichier autonome que tu peux double-cliquer pour l'ouvrir dans Chrome/Edge : il affiche le schéma graphique SVG cliquable (avec zoom), la liste des entités, les relations, le dictionnaire de données filtrable et le tableau des 14 règles `RG`.

---

## 3. Les 5 questions les plus probables en soutenance (et quoi répondre)

1. **Pourquoi rattacher `NOTE` à `INSCRIPTION` et pas directement à `ETUDIANT` ?**  
   Parce qu'un étudiant a plusieurs inscriptions au fil des années (`FON-08` : réinscription). Rattacher la note à l'inscription permet de savoir exactement en quelle année et dans quel niveau la note a été obtenue, et garantit qu'un étudiant redoublant ou passant en année supérieure conserve son historique intact.

2. **Comment garantissez-vous `RG-01` (une seule inscription active par année) ?**  
   Par un index unique partiel : `UNIQUE (etudiant_id, annee_academique_id) WHERE statut = 'active'`. Ainsi, une ancienne inscription annulée ne bloque pas une nouvelle inscription active la même année.

3. **Comment fonctionne la traçabilité des notes publiées (`RG-08`) ?**  
   Dès qu'une note est `publiee` ou `verrouillee`, toute modification crée une ligne dans `note_historique` avec l'ancienne valeur, la nouvelle valeur, l'auteur et la date/heure exacte (`modifie_le`).

4. **Pourquoi séparer `Cycle`, `Cursus`, `Niveau`, `Filière` et `Spécialité` ?**  
   C'est une exigence du cahier des charges (`Document 1 §8`) : ces 5 notions correspondent à l'organisation de SUP'PTIC et restent configurables en base sans toucher au code Python ou React si l'école ajoute un nouveau cursus.

5. **Comment évitez-vous la suppression d'un étudiant qui a déjà des notes (`RG-13`) ?**  
   On utilise une désactivation logique (`actif = FALSE`) et on interdit le `ON DELETE CASCADE` sur `etudiant`, de sorte que l'intégrité des relevés et des notes soit toujours préservée.

---

## 4. Commandes PowerShell pour publier ton travail sur GitHub (Document 4)

```powershell
# Vérifier ta branche et ton historique local
cd C:\Users\LENOVO\.gemini\antigravity\scratch\ScolarNova
git status
git log -n 2

# Pousser ta branche sur GitHub
git push -u origin feature/mcd-dictionnaire-donnees

# Créer la Pull Request vers la branche database (avec GitHub CLI ou sur github.com)
gh pr create --base database --title "feat: ajout du modele conceptuel, dictionnaire des donnees et relations" --body "Closes #<num_issue>"
```
