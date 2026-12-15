# Dictionnaire des Données — ScolarNova

**Auteur** : Membre 2 — Pôle Base de données 1 (BD 1)  
**Référence** : Documents 1 & 2, schéma PostgreSQL (`01_schema.sql`) et modèles SQLAlchemy (`backend/app/models/`)  
**Convention** : Noms techniques en minuscules (`snake_case`), sans accent ni espace.

---

## 1. Domaine Identité et Accès

### 1.1 `utilisateur` — Compte de connexion

| Attribut | Type logique / PostgreSQL | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|
| `id` | `SERIAL` / `INTEGER` | — | Non | Auto | `PK` | Identifiant unique du compte |
| `identifiant` *(backend: `username`)* | `VARCHAR` | 64–100 | Non | — | `UNIQUE` | Identifiant de connexion (`FON-01`) |
| `mot_de_passe_hash` *(backend: `password_hash`)* | `VARCHAR` | 255 | Non | — | — | Empreinte bcrypt/Argon2 du mot de passe (jamais en clair) |
| `role` *(si modèle mono-rôle V1)* | `VARCHAR` | 20 | Non | — | `IN ('administrateur','scolarite','enseignant','etudiant','administratif')` | Rôle principal embarqué dans le jeton JWT (`FON-02`) |
| `actif` | `BOOLEAN` | — | Non | `TRUE` | — | Permet la désactivation sans suppression (`FON-02`) |
| `cree_le` | `TIMESTAMPTZ` | — | Non | `now()` | — | Date/heure de création du compte |

### 1.2 `role` et `utilisateur_role` — Référentiel des rôles (modèle normalisé)

| Table | Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|---|
| `role` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du rôle |
| `role` | `code` | `VARCHAR` | 30 | Non | — | `UNIQUE` | Code système (`administrateur`, `scolarite`, `enseignant`, `etudiant`) |
| `role` | `libelle` | `VARCHAR` | 100 | Non | — | — | Libellé lisible du rôle |
| `utilisateur_role` | `utilisateur_id` | `INTEGER` | — | Non | — | `PK, FK -> utilisateur(id)` | Compte concerné |
| `utilisateur_role` | `role_id` | `INTEGER` | — | Non | — | `PK, FK -> role(id)` | Rôle attribué au compte |

---

## 2. Domaine Scolarité (Acteurs)

### 2.1 `etudiant` — Fiche étudiant

| Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|
| `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant technique de l'étudiant |
| `matricule` | `VARCHAR` | 20–32 | Non | — | `UNIQUE` | Numéro matricule unique de l'étudiant (`FON-04`) |
| `nom` | `VARCHAR` | 100–120 | Non | — | — | Nom de famille |
| `prenom` | `VARCHAR` | 100–120 | Non | — | — | Prénom(s) |
| `email` | `VARCHAR` | 120 | Oui | `NULL` | — | Adresse courriel de contact |
| `date_naissance` | `DATE` | — | Oui | `NULL` | — | Date de naissance (état civil pour certificat de scolarité) |
| `lieu_naissance` | `VARCHAR` | 120 | Oui | `NULL` | — | Lieu de naissance |
| `nom_pere` | `VARCHAR` | 120 | Oui | `NULL` | — | Filiation paternelle |
| `nom_mere` | `VARCHAR` | 120 | Oui | `NULL` | — | Filiation maternelle |
| `promotion` | `VARCHAR` | 16 | Oui | `NULL` | — | Promotion / cohorte d'entrée |
| `specialite_id` | `INTEGER` | — | Oui | `NULL` | `FK -> specialite(id)` | Spécialité de rattachement |
| `actif` | `BOOLEAN` | — | Non | `TRUE` | — | Désactivation logique (`RG-13`, jamais supprimé si notes présentes) |
| `utilisateur_id` | `INTEGER` | — | Oui | `NULL` | `UNIQUE, FK -> utilisateur(id)` | Compte utilisateur lié (relation 0..1) |

### 2.2 `enseignant` — Fiche enseignant

| Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|
| `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant technique |
| `matricule` | `VARCHAR` | 32 | Non | — | `UNIQUE` | Matricule unique de l'enseignant (`FON-05`) |
| `nom` | `VARCHAR` | 100–120 | Non | — | — | Nom de famille |
| `prenom` | `VARCHAR` | 100–120 | Non | — | — | Prénom(s) |
| `email` | `VARCHAR` | 120 | Oui | `NULL` | — | Courriel professionnel |
| `actif` | `BOOLEAN` | — | Non | `TRUE` | — | État d'activité de l'enseignant |
| `utilisateur_id` | `INTEGER` | — | Oui | `NULL` | `UNIQUE, FK -> utilisateur(id)` | Compte utilisateur associé |

### 2.3 `personnel_administratif` — Agent administratif (`FON-06`)

| Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|
| `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant technique |
| `matricule` | `VARCHAR` | 32 | Non | — | `UNIQUE` | Matricule interne du personnel |
| `nom` | `VARCHAR` | 100–120 | Non | — | — | Nom de famille |
| `prenom` | `VARCHAR` | 100–120 | Non | — | — | Prénom(s) |
| `email` | `VARCHAR` | 120 | Oui | `NULL` | — | Courriel interne |
| `fonction` | `VARCHAR` | 100 | Oui | `NULL` | — | Poste ou fonction administrative |
| `actif` | `BOOLEAN` | — | Non | `TRUE` | — | État d'activité |
| `utilisateur_id` | `INTEGER` | — | Oui | `NULL` | `UNIQUE, FK -> utilisateur(id)` | Compte utilisateur éventuel |

---

## 3. Domaine Pédagogie (Référentiel configurable)

| Table | Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|---|
| `cycle` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du cycle (`Licence`, `Master`) |
| `cycle` | `code` | `VARCHAR` | 20–32 | Non | — | `UNIQUE` | Code court (`LIC`, `MAS`) |
| `cycle` | `libelle` | `VARCHAR` | 100–120 | Non | — | — | Libellé officiel du cycle |
| `cycle` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | Visibilité/activation dans le référentiel |
| `cursus` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du cursus |
| `cursus` | `cycle_id` | `INTEGER` | — | Non | — | `FK -> cycle(id)` | Cycle parent (`RG-03`) |
| `cursus` | `code` | `VARCHAR` | 20–32 | Non | — | `UNIQUE(cycle_id, code)` | Code (`ITT`, `IPT`, `ING`, `ADM`) |
| `cursus` | `libelle` | `VARCHAR` | 100–120 | Non | — | — | Nom du cursus |
| `cursus` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | État d'activation |
| `niveau` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du niveau |
| `niveau` | `cursus_id` | `INTEGER` | — | Non | — | `FK -> cursus(id)` | Cursus parent (`RG-03`) |
| `niveau` | `code` | `VARCHAR` | 20–32 | Non | — | `UNIQUE(cursus_id, code)` | Code (`ITT1`..`ITT3`, `IPT1`..`IPT3`, `IT1`..`IT2`, `ADM1`..`ADM2`) |
| `niveau` | `libelle` | `VARCHAR` | 100–120 | Non | — | — | Libellé du niveau |
| `niveau` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | État d'activation |
| `filiere` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de la filière |
| `filiere` | `niveau_id` | `INTEGER` | — | Non | — | `FK -> niveau(id)`, `UNIQUE(id, niveau_id)` | Niveau unique auquel appartient la filière (`RG-04`) |
| `filiere` | `code` | `VARCHAR` | 30–32 | Non | — | `UNIQUE` | Code conservé tel quel (`ITT3-IR`, `ITT3-RC`, `ITT3-RT`, `H-02`) |
| `filiere` | `libelle` | `VARCHAR` | 100–120 | Non | — | — | Intitulé de la filière |
| `filiere` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | État d'activation |
| `specialite` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de la spécialité |
| `specialite` | `cursus_id` | `INTEGER` | — | Oui | `NULL` | `FK -> cursus(id)` | Cursus parent (`RG-05` / `H-06`) |
| `specialite` | `niveau_id` | `INTEGER` | — | Oui | `NULL` | `FK -> niveau(id)`, `CHECK ((cursus_id IS NULL) <> (niveau_id IS NULL))` | Niveau parent alternatif (`RG-05`) |
| `specialite` | `code` | `VARCHAR` | 30–32 | Non | — | `UNIQUE` | Code (`SERES`, `SRM`) |
| `specialite` | `libelle` | `VARCHAR` | 100–120 | Non | — | — | Libellé de la spécialité |
| `specialite` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | État d'activation |

### 3.2 `annee_academique`, `semestre`, `unite_enseignement`, `matiere`

| Table | Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|---|
| `annee_academique` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de l'année académique |
| `annee_academique` | `code` *(ou `libelle`)* | `VARCHAR` | 16–20 | Non | — | `UNIQUE` | Libellé normalisé, ex. `2026-2027` |
| `annee_academique` | `date_debut` | `DATE` | — | Oui | `NULL` | — | Date d'ouverture de l'année |
| `annee_academique` | `date_fin` | `DATE` | — | Oui | `NULL` | `CHECK (date_fin > date_debut)` | Date de clôture |
| `annee_academique` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | Indique l'année en cours ou active |
| `semestre` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du semestre |
| `semestre` | `annee_academique_id` | `INTEGER` | — | Non | — | `FK -> annee_academique(id)` | Année rattachée |
| `semestre` | `numero` | `SMALLINT` | — | Non | — | `CHECK (numero IN (1, 2))`, `UNIQUE(annee_academique_id, numero)` | Numéro de semestre (S1 ou S2) |
| `unite_enseignement` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de l'UE |
| `unite_enseignement` | `niveau_id` | `INTEGER` | — | Non | — | `FK -> niveau(id)` | Niveau d'enseignement (`FON-09`) |
| `unite_enseignement` | `annee_academique_id` | `INTEGER` | — | Oui | `NULL` | `FK -> annee_academique(id)` | Année académique de l'UE (selon option modèle) |
| `unite_enseignement` | `semestre_id` | `INTEGER` | — | Oui | `NULL` | `FK -> semestre(id)` | Semestre de rattachement |
| `unite_enseignement` | `code` | `VARCHAR` | 20–32 | Non | — | `UNIQUE` par niveau (ou niveau + année) | Code de l'UE (ex. `INF301`) |
| `unite_enseignement` | `libelle` | `VARCHAR` | 120–150 | Non | — | — | Intitulé de l'UE |
| `unite_enseignement` | `credits` | `SMALLINT` / `INTEGER` | — | Oui | `NULL` | `CHECK (credits > 0)` | Crédits ECTS / académiques |
| `unite_enseignement` | `coefficient` | `NUMERIC(4,2)` | — | Oui | `NULL` | `CHECK (coefficient > 0)` | Coefficient de pondération |
| `unite_enseignement` | `volume_horaire` | `SMALLINT` | — | Oui | `NULL` | `CHECK (volume_horaire > 0)` | Volume horaire total en heures |
| `unite_enseignement` | `actif` | `BOOLEAN` | — | Non | `TRUE` | — | Statut d'activation de l'UE |
| `matiere` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de la matière |
| `matiere` | `ue_id` | `INTEGER` | — | Non | — | `FK -> unite_enseignement(id)` | UE parente unique (`FON-09`) |
| `matiere` | `code` | `VARCHAR` | 20–32 | Non | — | `UNIQUE(ue_id, code)` | Code court de la matière |
| `matiere` | `libelle` | `VARCHAR` | 120–150 | Non | — | — | Intitulé de la matière |

---

## 4. Domaine Inscriptions et Affectations

### 4.1 `inscription` (`FON-07`, `FON-08`, `RG-01`, `RG-02`)

| Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|
| `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de l'inscription |
| `etudiant_id` | `INTEGER` | — | Non | — | `FK -> etudiant(id)` | Étudiant inscrit |
| `annee_id` *(SQL: `annee_academique_id`)* | `INTEGER` | — | Non | — | `FK -> annee_academique(id)` | Année académique de l'inscription |
| `niveau_id` | `INTEGER` | — | Non | — | `FK -> niveau(id)` | Niveau d'étude (`RG-02`) |
| `filiere_id` | `INTEGER` | — | Oui | `NULL` | `FK (filiere_id, niveau_id) -> filiere(id, niveau_id)` | Filière éventuelle cohérente avec le niveau |
| `specialite_id` | `INTEGER` | — | Oui | `NULL` | `FK -> specialite(id)` | Spécialité éventuelle |
| `statut` | `VARCHAR` | 12–16 | Non | `'en_attente'` / `'active'` | `CHECK (statut IN ('en_attente', 'active', 'annulee'))` | État de l'inscription ; index unique sur `(etudiant_id, annee_id)` actif (`RG-01`) |
| `cree_le` | `TIMESTAMPTZ` | — | Non | `now()` | — | Date d'enregistrement |

### 4.2 `affectation` (`FON-05`, `RG-06`)

| Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|
| `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de l'affectation |
| `enseignant_id` | `INTEGER` | — | Non | — | `FK -> enseignant(id)` | Enseignant affecté |
| `ue_id` | `INTEGER` | — | Non | — | `FK -> unite_enseignement(id)` | UE enseignée |
| `annee_id` *(SQL: `annee_academique_id`)* | `INTEGER` | — | Non | — | `FK -> annee_academique(id)`, `UNIQUE(enseignant_id, ue_id, annee_id)` | Année académique ; autorise la saisie des notes (`RG-06`) |

---

## 5. Domaine Évaluation et Résultats

### 5.1 `note`, `note_historique`, `resultat` (`FON-10` à `FON-12`, `RG-06` à `RG-08`)

| Table | Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|---|
| `note` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de la note |
| `note` | `inscription_id` | `INTEGER` | — | Non | — | `FK -> inscription(id)` | Inscription de l'étudiant évalué |
| `note` | `ue_id` | `INTEGER` | — | Non | — | `FK -> unite_enseignement(id)`, `UNIQUE(inscription_id, ue_id)` | UE évaluée |
| `note` | `valeur` | `NUMERIC(4,2)` | — | Non *(ou Oui)* | — | `CHECK (valeur >= 0 AND valeur <= 20)` | Note sur 20 (`RG-07`) |
| `note` | `statut` | `VARCHAR` | 12 | Non | `'brouillon'` | `CHECK (statut IN ('brouillon', 'publiee', 'verrouillee'))` | Cycle de validation (`RG-08`, `FON-12`) |
| `note` | `saisi_par_id` *(SQL: `saisie_par`)* | `INTEGER` | — | Non *(ou Oui)* | — | `FK -> utilisateur(id)` *(ou `enseignant(id)`)* | Auteur de la saisie |
| `note` | `modifie_le` | `TIMESTAMPTZ` | — | Non | `now()` | — | Dernière date de mise à jour |
| `note_historique` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de trace d'audit |
| `note_historique` | `note_id` | `INTEGER` | — | Non | — | `FK -> note(id)` | Note concernée (`RG-08`) |
| `note_historique` | `ancienne_valeur` | `NUMERIC(4,2)` | — | Non | — | — | Valeur avant modification |
| `note_historique` | `nouvelle_valeur` | `NUMERIC(4,2)` | — | Non | — | — | Nouvelle valeur enregistrée (ou identique si déverrouillage) |
| `note_historique` | `auteur_id` *(SQL: `modifie_par`)* | `INTEGER` | — | Non *(ou Oui)* | — | `FK -> utilisateur(id)` | Compte ayant modifié/déverrouillé la note |
| `note_historique` | `modifie_le` | `TIMESTAMPTZ` | — | Non | `now()` | — | Horodatage de la modification |
| `resultat` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du résultat synthétique |
| `resultat` | `inscription_id` | `INTEGER` | — | Non | — | `FK -> inscription(id)` | Inscription concernée |
| `resultat` | `ue_id` | `INTEGER` | — | Oui | `NULL` | `FK -> unite_enseignement(id)`, `UNIQUE(inscription_id, COALESCE(ue_id, 0))` | `NULL` pour le bilan annuel, sinon résultat de l'UE |
| `resultat` | `moyenne` | `NUMERIC(5,2)` | — | Oui | `NULL` | `CHECK (moyenne >= 0 AND moyenne <= 20)` | Moyenne calculée (`H-01` à confirmer) |
| `resultat` | `decision` | `VARCHAR` | 30 | Oui | `NULL` | — | Décision (`Admis`, `Ajourné`, `Validé`, etc.) |
| `resultat` | `publie` | `BOOLEAN` | — | Non | `FALSE` | — | Visibilité étudiant |
| `resultat` | `calcule_le` | `TIMESTAMPTZ` | — | Non | `now()` | — | Date de calcul |

---

## 6. Domaine Planning (Emploi du temps)

| Table | Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|---|
| `salle` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de salle |
| `salle` | `code` | `VARCHAR` | 20 | Non | — | `UNIQUE` | Code salle (ex. `A101`, `LAB-INFO`) |
| `salle` | `libelle` | `VARCHAR` | 100 | Non | — | — | Nom complet de la salle |
| `salle` | `capacite` | `SMALLINT` | — | Oui | `NULL` | `CHECK (capacite > 0)` | Capacité d'accueil |
| `groupe` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du groupe |
| `groupe` | `niveau_id` | `INTEGER` | — | Non | — | `FK -> niveau(id)`, `UNIQUE(niveau_id, code)` | Niveau du groupe |
| `groupe` | `code` | `VARCHAR` | 30 | Non | — | — | Code du groupe (ex. `ITT3-G1`) |
| `creneau` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du créneau |
| `creneau` | `ue_id` | `INTEGER` | — | Non | — | `FK -> unite_enseignement(id)` | UE dispensée |
| `creneau` | `enseignant_id` | `INTEGER` | — | Non | — | `FK -> enseignant(id)` | Enseignant assigné (`RG-09`) |
| `creneau` | `annee_id` | `INTEGER` | — | Non | — | `FK -> annee_academique(id)` | Année académique du créneau |
| `creneau` | `groupe_id` *(backend: `groupe VARCHAR(32)`)* | `INTEGER` / `VARCHAR` | 32 | Non | — | `FK -> groupe(id)` | Groupe d'étudiants concerné |
| `creneau` | `salle_id` *(backend: `salle VARCHAR(32)`)* | `INTEGER` / `VARCHAR` | 32 | Non | — | `FK -> salle(id)` | Salle occupée (`RG-10`) |
| `creneau` | `jour` *(SQL: `date_creneau`)* | `DATE` | — | Non | — | — | Date du cours |
| `creneau` | `debut` *(SQL: `heure_debut`)* | `TIME` | — | Non | — | — | Heure de début |
| `creneau` | `fin` *(SQL: `heure_fin`)* | `TIME` | — | Non | — | `CHECK (fin > debut)` | Heure de fin |
| `creneau` | `plage` *(SQL PostgreSQL)* | `TSRANGE` | — | Non | Générée | `EXCLUDE USING gist` sur enseignant, salle, groupe | Plage horaire anti-chevauchement (`RG-09`, `RG-10`) |
| `creneau` | `publie` | `BOOLEAN` | — | Non | `FALSE` | — | Seuls les créneaux publiés sont visibles (`FON-14`) |

---

## 7. Domaine Notifications et Documents Académiques

| Table | Attribut | Type | Taille | Null | Défaut | Contraintes | Description métier |
|---|---|---|---|---|---|---|---|
| `notification` | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant de la notification |
| `notification` | `utilisateur_id` | `INTEGER` | — | Non | — | `FK -> utilisateur(id)` | Compte destinataire (`FON-16`) |
| `notification` | `titre` | `VARCHAR` | 120 | Non *(backend)* | — | — | Titre court de la notification |
| `notification` | `message` | `VARCHAR` | 500 | Non | — | — | Corps du message |
| `notification` | `lue` | `BOOLEAN` | — | Non | `FALSE` | — | Marqueur de lecture (jamais supprimée) |
| `notification` | `cree_le` | `TIMESTAMPTZ` | — | Non | `now()` | — | Date d'émission |
| `document_emis` *(SQL: `document_academique`)* | `id` | `SERIAL` | — | Non | Auto | `PK` | Identifiant du document émis |
| `document_emis` | `numero` | `VARCHAR` | 30–32 | Non | — | `UNIQUE` | Numéro officiel unique (`RG-12`) |
| `document_emis` | `type` | `VARCHAR` | 30–32 | Non | — | `CHECK` sur types officiels | `certificat_scolarite`, `releve_notes`, `attestation_reussite`, `emploi_du_temps` |
| `document_emis` | `etudiant_id` | `INTEGER` | — | Oui | `NULL` | `FK -> etudiant(id)` | Étudiant destinataire (`RG-11`) |
| `document_emis` | `enseignant_id` | `INTEGER` | — | Oui | `NULL` | `FK -> enseignant(id)` | Enseignant destinataire (EDT imprimable) |
| `document_emis` | `annee_id` | `INTEGER` | — | Non *(backend)* | — | `FK -> annee_academique(id)` | Année académique de référence |
| `document_emis` | `date_emission` | `DATE` / `TIMESTAMPTZ` | — | Non | `now()` | — | Date officielle d'émission (`RG-12`) |
| `document_emis` | `contenu` | `JSON` | — | Non *(backend)* | — | — | Cliché figé des données à l'émission pour régénération PDF à l'identique |
| `document_emis` | `chemin_fichier` | `VARCHAR` | 255 | Oui | `NULL` | — | Chemin éventuel si archivé sur disque |
| `document_emis` | `cree_par_id` | `INTEGER` | — | Non *(backend)* | — | `FK -> utilisateur(id)` | Utilisateur ayant généré le document |
