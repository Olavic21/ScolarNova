# Catalogue des Relations et Passage MCD → MLD — ScolarNova

**Auteur** : Membre 2 — Pôle Base de données 1 (BD 1)  
**Objet** : Formalisation de toutes les associations du Modèle Conceptuel des Données, justification des cardinalités Merise/UML et règles de transformation vers le Modèle Logique de Données (MLD).

---

## 1. Convention de notation des cardinalités

- **Notation Merise** : `(min,max)` lue depuis l'entité source vers l'association :
  - `0,1` : au plus un (facultatif) ;
  - `1,1` : exactement un (obligatoire) ;
  - `0,n` : zéro, un ou plusieurs ;
  - `1,n` : au moins un.
- **Règles de passage MCD → MLD** :
  1. **Association hiérarchique `(1,1)` — `(0,n)` ou `(0,1)` — `(0,n)`** : la clé primaire du côté `0,n` migre comme clé étrangère (`FK`) dans la table côté `1,1` (non nulle) ou `0,1` (nullable).
  2. **Association `(0,1)` — `(0,1)`** : migration de clé étrangère avec contrainte `UNIQUE` sur l'entité dépendante (ou fusion si sémantique identique).
  3. **Association porteuse ou `(0,n)` — `(0,n)`** : transformation en table d'association dédiée dont la clé primaire est composée (ou clé technique `id` + `UNIQUE` sur le n-uplet métier).

---

## 2. Tableau complet des relations du système

### 2.1 Domaine Identité, Accès et Acteurs

| # | Association | Entité A (Cardinalité) | Entité B (Cardinalité) | Traduction MLD / Clé étrangère | Justification métier & Règles |
|---|---|---|---|---|---|
| **R-01** | `POSSEDE_ROLE` | `UTILISATEUR` `(1,n)` *(ou `1,1`)* | `ROLE` `(0,n)` | Table `utilisateur_role(utilisateur_id, role_id)` *(ou colonne `utilisateur.role` en V1)* | Un compte possède au moins un rôle définissant ses droits (`FON-02`). La table d'association permet l'évolution multi-rôles. |
| **R-02** | `COMPTE_ETUDIANT` | `UTILISATEUR` `(0,1)` | `ETUDIANT` `(0,1)` | `etudiant.utilisateur_id FK -> utilisateur.id (UNIQUE)` | Un étudiant peut disposer d'un compte pour consulter ses notes/EDT (`FON-12`, `FON-14`). Un compte correspond à au plus une fiche. |
| **R-03** | `COMPTE_ENSEIGNANT` | `UTILISATEUR` `(0,1)` | `ENSEIGNANT` `(0,1)` | `enseignant.utilisateur_id FK -> utilisateur.id (UNIQUE)` | Un enseignant dispose d'un compte pour saisir les notes (`FON-10`). Disjoint d'un compte étudiant/personnel. |
| **R-04** | `COMPTE_PERSONNEL` | `UTILISATEUR` `(0,1)` | `PERSONNEL_ADMINISTRATIF` `(0,1)` | `personnel_administratif.utilisateur_id FK -> utilisateur.id (UNIQUE)` | Un agent administratif peut être relié à un compte utilisateur (`FON-06`). |

### 2.2 Domaine Pédagogie (Référentiel)

| # | Association | Entité A (Cardinalité) | Entité B (Cardinalité) | Traduction MLD / Clé étrangère | Justification métier & Règles |
|---|---|---|---|---|---|
| **R-05** | `APPARTIENT_CYCLE` | `CURSUS` `(1,1)` | `CYCLE` `(0,n)` | `cursus.cycle_id FK -> cycle.id (NOT NULL)` | **RG-03** : tout cursus (ex. `ITT`, `ING`) appartient à un seul cycle (`Licence` ou `Master`). |
| **R-06** | `APPARTIENT_CURSUS` | `NIVEAU` `(1,1)` | `CURSUS` `(0,n)` | `niveau.cursus_id FK -> cursus.id (NOT NULL)` | **RG-03** : tout niveau (ex. `ITT1`, `IT1`) relève d'un unique cursus. |
| **R-07** | `SUBDIVISE_NIVEAU` | `FILIERE` `(1,1)` | `NIVEAU` `(0,n)` | `filiere.niveau_id FK -> niveau.id (NOT NULL)` + `UNIQUE(id, niveau_id)` | **RG-04** : une filière (ex. `ITT3-IR`) est rattachée à un unique niveau. L'index `UNIQUE(id, niveau_id)` permet le contrôle FK composite depuis `INSCRIPTION`. |
| **R-08** | `ORIENTE_CURSUS` | `SPECIALITE` `(0,1)` | `CURSUS` `(0,n)` | `specialite.cursus_id FK -> cursus.id` | **RG-05 / H-06** : spécialités rattachées au cursus (ex. `SERES`, `SRM` pour `Ingénieurs`). |
| **R-09** | `ORIENTE_NIVEAU` | `SPECIALITE` `(0,1)` | `NIVEAU` `(0,n)` | `specialite.niveau_id FK -> niveau.id` *(XOR avec `cursus_id`)* | **RG-05** : option de rattachement direct au niveau si configurée par l'établissement. |
| **R-10** | `DECOUPE_ANNEE` | `SEMESTRE` `(1,1)` | `ANNEE_ACADEMIQUE` `(0,n)` | `semestre.annee_academique_id FK -> annee_academique.id` + `UNIQUE(annee_academique_id, numero)` | Une année académique comporte 2 semestres distincts (`numero IN (1, 2)`). |
| **R-11** | `PROGRAMME_NIVEAU` | `UNITE_ENSEIGNEMENT` `(1,1)` | `NIVEAU` `(0,n)` | `unite_enseignement.niveau_id FK -> niveau.id (NOT NULL)` | Chaque UE est enseignée dans un niveau donné. |
| **R-12** | `RATTACHE_ANNEE_UE` | `UNITE_ENSEIGNEMENT` `(0,1)` *(ou `1,1`)* | `ANNEE_ACADEMIQUE` `(0,n)` | `unite_enseignement.annee_academique_id FK -> annee_academique.id` | Document 1 §10 : une UE est rattachée à une année académique (ou réutilisable par niveau selon option MLD). |
| **R-13** | `RATTACHE_SEMESTRE` | `UNITE_ENSEIGNEMENT` `(0,1)` | `SEMESTRE` `(0,n)` | `unite_enseignement.semestre_id FK -> semestre.id` | Permet de situer l'UE dans S1 ou S2 pour les relevés de notes semestriels. |
| **R-14** | `COMPOSE_UE` | `MATIERE` `(1,1)` | `UNITE_ENSEIGNEMENT` `(0,n)` | `matiere.ue_id FK -> unite_enseignement.id (NOT NULL)` | **FON-09** : une matière appartient à une et une seule UE ; une UE regroupe une ou plusieurs matières. |

### 2.3 Domaine Inscriptions et Affectations

| # | Association | Entité A (Cardinalité) | Entité B (Cardinalité) | Traduction MLD / Clé étrangère | Justification métier & Règles |
|---|---|---|---|---|---|
| **R-15** | `INSCRIT_ETUDIANT` | `INSCRIPTION` `(1,1)` | `ETUDIANT` `(0,n)` | `inscription.etudiant_id FK -> etudiant.id (NOT NULL)` | Conserve l'historique complet des inscriptions et réinscriptions successives d'un étudiant (`FON-08`). |
| **R-16** | `INSCRIT_ANNEE` | `INSCRIPTION` `(1,1)` | `ANNEE_ACADEMIQUE` `(0,n)` | `inscription.annee_id FK -> annee_academique.id (NOT NULL)` | **RG-01** : combinée à `etudiant_id`, garantit au plus une inscription active par étudiant et par année. |
| **R-17** | `INSCRIT_NIVEAU` | `INSCRIPTION` `(1,1)` | `NIVEAU` `(0,n)` | `inscription.niveau_id FK -> niveau.id (NOT NULL)` | **RG-02** : toute inscription cible obligatoirement un niveau. |
| **R-18** | `INSCRIT_FILIERE` | `INSCRIPTION` `(0,1)` | `FILIERE` `(0,n)` | `inscription.filiere_id FK` + `FOREIGN KEY (filiere_id, niveau_id) REFERENCES filiere(id, niveau_id)` | **RG-02 + RG-04** : la filière choisie doit obligatoirement appartenir au même `niveau_id` que l'inscription. |
| **R-19** | `INSCRIT_SPECIALITE` | `INSCRIPTION` `(0,1)` | `SPECIALITE` `(0,n)` | `inscription.specialite_id FK -> specialite.id` | **RG-02** : spécialité optionnelle au niveau de l'inscription (ou portée sur `ETUDIANT.specialite_id` pour la scolarité). |
| **R-20** | `AFFECTER` *(ternaire)* | `ENSEIGNANT` `(0,n)` × `UE` `(0,n)` × `ANNEE` `(0,n)` | Entité associative `AFFECTATION` | `affectation(enseignant_id, ue_id, annee_id)` + `UNIQUE(enseignant_id, ue_id, annee_id)` | **FON-05 & RG-06** : un enseignant peut intervenir sur plusieurs UE une même année, et une UE peut être co-enseignée. |

### 2.4 Domaine Évaluation et Résultats

| # | Association | Entité A (Cardinalité) | Entité B (Cardinalité) | Traduction MLD / Clé étrangère | Justification métier & Règles |
|---|---|---|---|---|---|
| **R-21** | `OBTIENT_NOTE` | `NOTE` `(1,1)` | `INSCRIPTION` `(0,n)` | `note.inscription_id FK -> inscription.id (NOT NULL)` | Une note est rattachée à l'inscription annuelle de l'étudiant (et non directement à `ETUDIANT`, pour préserver l'historique annuel `FON-08`). |
| **R-22** | `EVALUE_UE` | `NOTE` `(1,1)` | `UNITE_ENSEIGNEMENT` `(0,n)` | `note.ue_id FK -> unite_enseignement.id (NOT NULL)` + `UNIQUE(inscription_id, ue_id)` | Une seule note consolidée par inscription et par UE (`Document 2 §13`). |
| **R-23** | `SAISIT_NOTE` | `NOTE` `(1,1)` *(ou `0,1`)* | `UTILISATEUR` / `ENSEIGNANT` `(0,n)` | `note.saisi_par_id FK -> utilisateur.id` *(ou `enseignant.id`)* | Trace l'auteur initial de la saisie (`RG-06`). |
| **R-24** | `HISTORISE_NOTE` | `NOTE_HISTORIQUE` `(1,1)` | `NOTE` `(0,n)` | `note_historique.note_id FK -> note.id (NOT NULL)` | **RG-08** : chaque modification d'une note publiée (ou déverrouillage) génère une entrée d'audit immuable. |
| **R-25** | `AUTEUR_MODIF_NOTE` | `NOTE_HISTORIQUE` `(1,1)` | `UTILISATEUR` `(0,n)` | `note_historique.auteur_id FK -> utilisateur.id` | **RG-08** : identifie le membre du service de la scolarité ayant effectué la modification. |
| **R-26** | `SYNTHETISE_RESULTAT` | `RESULTAT` `(1,1)` | `INSCRIPTION` `(0,n)` | `resultat.inscription_id FK -> inscription.id` | Relie un résultat calculé (UE ou bilan annuel) à l'inscription correspondante. |
| **R-27** | `DETAILLE_RESULTAT_UE` | `RESULTAT` `(0,1)` | `UNITE_ENSEIGNEMENT` `(0,n)` | `resultat.ue_id FK -> unite_enseignement.id (NULLABLE)` | Si `ue_id IS NOT NULL` : résultat d'une UE ; si `ue_id IS NULL` : moyenne générale annuelle et décision d'admission. |

### 2.5 Domaine Planning (Emploi du temps)

| # | Association | Entité A (Cardinalité) | Entité B (Cardinalité) | Traduction MLD / Clé étrangère | Justification métier & Règles |
|---|---|---|---|---|---|
| **R-28** | `PLANIFIE_GROUPE` | `GROUPE` `(1,1)` | `NIVEAU` `(0,n)` | `groupe.niveau_id FK -> niveau.id` + `UNIQUE(niveau_id, code)` | Un groupe d'étudiants (TD/TP/promotion) appartient à un niveau. |
| **R-29** | `CRENEAU_UE` | `CRENEAU` `(1,1)` | `UNITE_ENSEIGNEMENT` `(0,n)` | `creneau.ue_id FK -> unite_enseignement.id` | Chaque séance porte sur une UE. |
| **R-30** | `CRENEAU_ENSEIGNANT` | `CRENEAU` `(1,1)` | `ENSEIGNANT` `(0,n)` | `creneau.enseignant_id FK -> enseignant.id` | **RG-09** : un enseignant anime un créneau ; aucun chevauchement toléré sur la même plage horaire. |
| **R-31** | `CRENEAU_SALLE` | `CRENEAU` `(1,1)` | `SALLE` `(0,n)` | `creneau.salle_id FK -> salle.id` | **RG-10** : une salle accueille un seul créneau à la fois. |
| **R-32** | `CRENEAU_GROUPE` | `CRENEAU` `(1,1)` | `GROUPE` `(0,n)` | `creneau.groupe_id FK -> groupe.id` | Empêche un même groupe d'avoir deux cours simultanés (`Document 1 §12`). |
| **R-33** | `CRENEAU_ANNEE` | `CRENEAU` `(1,1)` | `ANNEE_ACADEMIQUE` `(0,n)` | `creneau.annee_id FK -> annee_academique.id` | Permet de filtrer l'emploi du temps par année académique. |

### 2.6 Domaine Notifications et Documents académiques

| # | Association | Entité A (Cardinalité) | Entité B (Cardinalité) | Traduction MLD / Clé étrangère | Justification métier & Règles |
|---|---|---|---|---|---|
| **R-34** | `DESTINATAIRE_NOTIF` | `NOTIFICATION` `(1,1)` | `UTILISATEUR` `(0,n)` | `notification.utilisateur_id FK -> utilisateur.id` | **FON-16** : toute notification est adressée à un compte utilisateur précis et peut être marquée lue. |
| **R-35** | `DOCUMENT_ETUDIANT` | `DOCUMENT_ACADEMIQUE` `(0,1)` | `ETUDIANT` `(0,n)` | `document_academique.etudiant_id FK -> etudiant.id` | **RG-11 & RG-12** : certificats de scolarité, relevés de notes, attestations de réussite et EDT étudiant. |
| **R-36** | `DOCUMENT_ENSEIGNANT` | `DOCUMENT_ACADEMIQUE` `(0,1)` | `ENSEIGNANT` `(0,n)` | `document_academique.enseignant_id FK -> enseignant.id` | Emploi du temps imprimable à destination d'un enseignant (`Document 1 §13`). Contrainte `CHECK (etudiant_id IS NOT NULL OR enseignant_id IS NOT NULL)`. |
| **R-37** | `EMETTEUR_DOCUMENT` | `DOCUMENT_ACADEMIQUE` `(0,1)` | `UTILISATEUR` `(0,n)` | `document_academique.cree_par_id FK -> utilisateur.id` | Traçabilité de l'agent scolarité/admin ayant émis le document PDF. |

---

## 3. Contraintes d'intégrité inter-relations (invariants)

1. **Cohérence inscription / filière (`R-17` + `R-18`)** : une inscription rattachée à une `filiere_id` ne peut pointer que vers une filière appartenant au même `niveau_id` (`FOREIGN KEY (filiere_id, niveau_id) REFERENCES filiere(id, niveau_id)`).
2. **Cohérence note / niveau (`R-17` + `R-21` + `R-22`)** : une `NOTE` ne peut être créée que si `unite_enseignement.niveau_id = inscription.niveau_id`.
3. **Cohérence affectation / saisie (`R-20` + `R-23`)** : un enseignant ne peut saisir une note que s'il existe une `AFFECTATION` active pour `(enseignant_id, ue_id, inscription.annee_id)` (`RG-06`).
4. **Cohérence affectation / créneau (`R-20` + `R-29` + `R-30`)** : un créneau d'emploi du temps vérifie que l'enseignant est affecté à l'UE pour l'année considérée et qu'aucun chevauchement enseignant/salle/groupe n'existe (`RG-09`, `RG-10`).
5. **Immuabilité documentaire (`R-35` + `R-37`)** : un document émis conserve son `numero`, sa `date_emission` et son cliché `contenu` (`RG-12`), garantissant une régénération PDF identique dans le temps.
