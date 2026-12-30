# Rapport d'Alignement Base de Données ↔ Backend — SIGIS

**Auteur** : Membre 2 — Pôle Base de données 1 (BD 1)  
**Sources comparées** :
1. **Cahier des charges & Architecture** (Documents 1 et 2, v1.0)
2. **Script SQL de référence** : `database/sql/01_schema.sql` (branche `origin/feature/database-schema`, Pôle BD 2)
3. **Modèles SQLAlchemy & Migrations Alembic** : `backend/app/models/*.py` (branche `origin/backend`, Chef de projet)

---

## 1. Constat général

Les trois pôles ont bien respecté le périmètre fonctionnel et les règles métier `RG-01` à `RG-14`. Toutefois, le développement parallèle entre la branche `backend` (qui a déjà avancé jusqu'aux routes de réinscription et notifications) et la branche `feature/database-schema` (schéma PostgreSQL pur) a fait apparaître **10 écarts structurels**.  
Conformément au Document 3 (§12) et au Document 4 (§14), ces écarts doivent être arbitrés lors du point de synchronisation avant toute fusion dans `develop`.

---

## État de synchronisation au 29 décembre 2026

- Le coefficient des UE est désormais présent dans les modèles SQLAlchemy et dans la migration `b7d8e9f0a1b2`.
- La table `resultat` est désormais persistée dans SQLAlchemy et Alembic.
- Les attestations de réussite utilisent cette persistance avec les notes publiées ou verrouillées.
- Les écarts historiques restants concernent notamment `inscription.filiere_id`, les spécialités, les semestres et la normalisation PostgreSQL des créneaux.

---

## 2. Tableau comparatif des écarts et recommandations

| # | Table / Domaine | Schéma SQL BD 2 (`01_schema.sql`) | Modèles Backend (`origin/backend`) | Recommandation BD 1 (Arbitrage) |
|---|---|---|---|---|
| **1** | `utilisateur` / `role` | Tables séparées `role` + `utilisateur_role` (N-M), colonne `identifiant` | Colonne `role VARCHAR(20)` directe sur `utilisateur`, colonne `username` | **À unifier** : conserver `role` directe pour la V1 si l'authentification JWT reste mono-rôle, ou exposer une vue/migration vers `utilisateur_role`. Harmoniser le nommage (`username` vs `identifiant`). |
| **2** | `etudiant` | Colonnes de base : `matricule`, `nom`, `prenom`, `actif`, `utilisateur_id` | Ajoute `email`, `date_naissance`, `lieu_naissance`, `nom_pere`, `nom_mere`, `promotion`, `specialite_id` | **Adopter les colonnes du Backend** dans `01_schema.sql` : elles sont indispensables à la génération des certificats de scolarité (`Document 1 §13`). |
| **3** | `enseignant` & `personnel_administratif` | `enseignant` sans `matricule` ; `personnel_administratif` avec `fonction` mais sans `matricule` | Les deux tables ont `matricule` et `email` ; pas de `fonction` sur `personnel_administratif` | **Fusionner les deux apports** : garder `matricule` + `email` (Backend) et conserver `fonction` (nullable) sur `personnel_administratif`. |
| **4** | `specialite` | `cursus_id` XOR `niveau_id` (`CHECK ((cursus_id IS NULL) <> (niveau_id IS NULL))`) | Rattachée uniquement à `cursus_id` (`H-06`) | **Arbitrage** : le choix `cursus_id` (H-06) couvre `SERES` et `SRM`, mais conserver `niveau_id` nullable avec contrainte XOR dans le MCD/SQL évite une migration cassante si une spécialité de niveau apparaît (`RG-05`). |
| **5** | `annee_academique` | `libelle`, `date_debut`, `date_fin` + table `semestre` | `code`, `actif` (pas de `date_debut`/`date_fin` ni de table `semestre`) | **Compléter le Backend** si besoin des dates/semestres, sinon ajouter `code` + `actif` dans `01_schema.sql` pour débloquer les tests. |
| **6** | `unite_enseignement` | Inclut `annee_academique_id`, `semestre_id`, `coefficient`, `volume_horaire` | Inclut `niveau_id`, `code`, `libelle`, `credits`, `actif` (sans `annee_id`, `semestre_id`, `coefficient`) | **Attention critique (`Document 1 §10`)** : le cahier des charges prévoit les coefficients pour le calcul des moyennes pondérées. Recommandé : ajouter au minimum `coefficient` (défaut `1.0`) côté backend. |
| **7** | `inscription` | `etudiant_id`, `annee_academique_id`, `niveau_id`, `filiere_id`, `specialite_id`, index partiel `WHERE statut = 'active'` (`RG-01`) | `etudiant_id`, `annee_id`, `niveau_id`, `statut`, contrainte `UNIQUE(etudiant_id, annee_id)` | **Attention (`RG-01` + `RG-02`)** : le backend n'a pas encore `filiere_id` ni `specialite_id` sur `inscription`, et empêche une réinscription après annulation (`UNIQUE` non filtrée). Recommandé : adopter l'index partiel `WHERE statut = 'active'` et ajouter `filiere_id` / `specialite_id`. |
| **8** | `note` & `note_historique` | `saisie_par -> enseignant(id)`, `modifie_par -> utilisateur(id)` + trigger PL/pgSQL `trg_note_historique()` | `saisi_par_id -> utilisateur(id)`, `auteur_id -> utilisateur(id)`, traçabilité gérée dans `notes_service.py` | **Attention au double audit** : si le trigger SQL ET le service Python écrivent tous deux dans `note_historique`, chaque modification sera doublée ! Choisir un seul mécanisme (service applicatif recommandé pour compatibilité SQLite en tests Pytest). |
| **9** | `resultat` | Table `resultat` présente dans `01_schema.sql` (`moyenne`, `decision`, `publie`) | Absente des modèles SQLAlchemy du backend | **Manque côté Backend** : la table `resultat` figure dans le Document 2 (§12) et `01_schema.sql`. À intégrer au backend lors de la finalisation des moyennes (`H-01`). |
| **10** | `creneau` & `document` | `creneau` normalisé avec `salle`, `groupe`, `tsrange` + GiST ; `document_academique` avec `chemin_fichier` | `creneau` avec `salle`/`groupe` `VARCHAR(32)` et `jour`/`debut`/`fin` ; `document_emis` avec `contenu JSON` et `annee_id` | **Alignement** : l'approche `contenu JSON` de `document_emis` garantit parfaitement `RG-12` (régénération identique). Pour `creneau`, les contraintes GiST de BD 2 sécurisent `RG-09`/`RG-10` au niveau PostgreSQL en complément du contrôle Python. |

---

## 3. Plan d'action proposé pour la synchronisation

1. **Pôle BD 1 + BD 2** : fusionner `feature/database-schema` et le présent dossier `database/` dans la branche `database`, puis aligner `01_schema.sql` avec les colonnes ajoutées par le backend (`etudiant` état civil, `notification.titre`, `document_emis.contenu`).
2. **Pôle Backend (Chef de projet)** : vérifier l'ajout de `filiere_id` sur `inscription` (`RG-02`), de `coefficient` sur `unite_enseignement`, et décider du modèle de `resultat` (table persistée ou vue SQL).
3. **Alembic** : une fois l'arbitrage validé, générer une migration Alembic propre de convergence et tester `alembic upgrade head` sur une base PostgreSQL vierge puis avec `02_seed.sql`.
