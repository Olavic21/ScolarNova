# Modèle Conceptuel des Données (MCD) — ScolarNova

**Auteur** : Membre 2 — Pôle Base de données 1 (BD 1)  
**Référence** : Document 1 (Cahier des charges v1.0), Document 2 (Architecture technique v1.0)  
**Méthodologie** : Modélisation Entité-Association (Merise / ER) structurée en 7 domaines fonctionnels

---

## 1. Principes de modélisation et domaines

Conformément aux documents de cadrage et d'architecture, le système d'information de **ScolarNova** est organisé en **7 domaines** afin de garantir la lisibilité, la séparation des responsabilités et l'évolutivité sans modification du code :

1. **Identité et accès** : comptes de connexion, rôles et permissions (`UTILISATEUR`, `ROLE`).
2. **Scolarité (Acteurs)** : fiches signalétiques des personnes physiques (`ETUDIANT`, `ENSEIGNANT`, `PERSONNEL_ADMINISTRATIF`).
3. **Pédagogie (Référentiel)** : structure académique configurable (`CYCLE`, `CURSUS`, `NIVEAU`, `FILIERE`, `SPECIALITE`, `ANNEE_ACADEMIQUE`, `SEMESTRE`, `UNITE_ENSEIGNEMENT`, `MATIERE`).
4. **Inscriptions et Affectations** : rattachement annuel des acteurs au cursus et aux UE (`INSCRIPTION`, `AFFECTATION`).
5. **Évaluation et Résultats** : saisie, publication, verrouillage, audit des notes et synthèse (`NOTE`, `NOTE_HISTORIQUE`, `RESULTAT`).
6. **Planning (Emploi du temps)** : planification sans chevauchement des créneaux (`SALLE`, `GROUPE`, `CRENEAU`).
7. **Notifications et Documents académiques** : alertes système et édition PDF numérotée (`NOTIFICATION`, `DOCUMENT_ACADEMIQUE`).

> **Principe d'intégrité (RG-13)** : Aucun étudiant disposant de notes ou d'historique académique n'est supprimé physiquement ; la désactivation repose sur un indicateur logique `actif = FALSE`.

---

## 2. Diagramme Entité-Relation global (MCD)

```mermaid
erDiagram
    ROLE ||--o{ UTILISATEUR : "definit (0,n / 1,1)"
    UTILISATEUR ||--o| ETUDIANT : "correspond_a (0,1 / 0,1)"
    UTILISATEUR ||--o| ENSEIGNANT : "correspond_a (0,1 / 0,1)"
    UTILISATEUR ||--o| PERSONNEL_ADMINISTRATIF : "correspond_a (0,1 / 0,1)"
    UTILISATEUR ||--o{ NOTIFICATION : "recoit (0,n / 1,1)"
    UTILISATEUR ||--o{ NOTE : "saisit (0,n / 1,1)"
    UTILISATEUR ||--o{ NOTE_HISTORIQUE : "modifie (0,n / 1,1)"
    UTILISATEUR ||--o{ DOCUMENT_ACADEMIQUE : "emet (0,n / 0,1)"

    CYCLE ||--o{ CURSUS : "regroupe (0,n / 1,1)"
    CURSUS ||--o{ NIVEAU : "contient (0,n / 1,1)"
    CURSUS ||--o{ SPECIALITE : "propose (0,n / 0,1)"
    NIVEAU ||--o{ FILIERE : "subdivise_en (0,n / 1,1)"
    NIVEAU ||--o{ SPECIALITE : "oriente_vers (0,n / 0,1)"
    NIVEAU ||--o{ UNITE_ENSEIGNEMENT : "programme (0,n / 1,1)"
    NIVEAU ||--o{ GROUPE : "forme (0,n / 1,1)"

    ANNEE_ACADEMIQUE ||--o{ SEMESTRE : "decoupe_en (0,n / 1,1)"
    ANNEE_ACADEMIQUE ||--o{ INSCRIPTION : "couvre (0,n / 1,1)"
    ANNEE_ACADEMIQUE ||--o{ AFFECTATION : "encadre (0,n / 1,1)"
    ANNEE_ACADEMIQUE ||--o{ UNITE_ENSEIGNEMENT : "planifie (0,n / 0,1)"
    ANNEE_ACADEMIQUE ||--o{ CRENEAU : "situe (0,n / 1,1)"
    ANNEE_ACADEMIQUE ||--o{ DOCUMENT_ACADEMIQUE : "reference (0,n / 0,1)"

    SEMESTRE ||--o{ UNITE_ENSEIGNEMENT : "regroupe (0,n / 0,1)"
    UNITE_ENSEIGNEMENT ||--o{ MATIERE : "composee_de (0,n / 1,1)"

    ETUDIANT ||--o{ INSCRIPTION : "effectue (0,n / 1,1)"
    NIVEAU ||--o{ INSCRIPTION : "accueille (0,n / 1,1)"
    FILIERE ||--o{ INSCRIPTION : "rattache (0,n / 0,1)"
    SPECIALITE ||--o{ INSCRIPTION : "specialise (0,n / 0,1)"
    SPECIALITE ||--o{ ETUDIANT : "oriente (0,n / 0,1)"

    ENSEIGNANT ||--o{ AFFECTATION : "est_affecte (0,n / 1,1)"
    UNITE_ENSEIGNEMENT ||--o{ AFFECTATION : "est_enseignee (0,n / 1,1)"

    INSCRIPTION ||--o{ NOTE : "obtient (0,n / 1,1)"
    UNITE_ENSEIGNEMENT ||--o{ NOTE : "evalue (0,n / 1,1)"
    NOTE ||--o{ NOTE_HISTORIQUE : "trace (0,n / 1,1)"
    INSCRIPTION ||--o{ RESULTAT : "synthetise (0,n / 1,1)"
    UNITE_ENSEIGNEMENT ||--o{ RESULTAT : "detaille (0,n / 0,1)"

    UNITE_ENSEIGNEMENT ||--o{ CRENEAU : "dispensee_dans (0,n / 1,1)"
    ENSEIGNANT ||--o{ CRENEAU : "anime (0,n / 1,1)"
    GROUPE ||--o{ CRENEAU : "assiste_a (0,n / 1,1)"
    SALLE ||--o{ CRENEAU : "heberge (0,n / 1,1)"

    ETUDIANT ||--o{ DOCUMENT_ACADEMIQUE : "recoit (0,n / 0,1)"
    ENSEIGNANT ||--o{ DOCUMENT_ACADEMIQUE : "recoit (0,n / 0,1)"
```

---

## 3. Vues détaillées par sous-domaine

### 3.1 Identité, Accès et Acteurs

```mermaid
erDiagram
    ROLE {
        int id PK
        string code UK
        string libelle
    }
    UTILISATEUR {
        int id PK
        string identifiant UK
        string mot_de_passe_hash
        bool actif
        datetime cree_le
    }
    ETUDIANT {
        int id PK
        string matricule UK
        string nom
        string prenom
        string email
        date date_naissance
        string lieu_naissance
        string nom_pere
        string nom_mere
        string promotion
        bool actif
    }
    ENSEIGNANT {
        int id PK
        string matricule UK
        string nom
        string prenom
        string email
        bool actif
    }
    PERSONNEL_ADMINISTRATIF {
        int id PK
        string matricule UK
        string nom
        string prenom
        string email
        string fonction
        bool actif
    }

    ROLE }o--o{ UTILISATEUR : "POSSEDE"
    UTILISATEUR |o--o| ETUDIANT : "LIE_ETUDIANT"
    UTILISATEUR |o--o| ENSEIGNANT : "LIE_ENSEIGNANT"
    UTILISATEUR |o--o| PERSONNEL_ADMINISTRATIF : "LIE_PERSONNEL"
```

- **Disjonction des fiches liées à un compte** : un même compte `UTILISATEUR` ne peut être lié qu'à **au plus une** fiche personne (`ETUDIANT`, `ENSEIGNANT` ou `PERSONNEL_ADMINISTRATIF`), avec unicité sur `utilisateur_id`.
- **Personnel administratif** (Document 1 §6) : entité métier dédiée ; son éventuel compte d'accès reste géré par l'administrateur/la scolarité (hypothèse à confirmer).

### 3.2 Référentiel pédagogique et Inscriptions

```mermaid
erDiagram
    CYCLE ||--o{ CURSUS : "CONTIENT"
    CURSUS ||--o{ NIVEAU : "STRUCTURE"
    CURSUS ||--o{ SPECIALITE : "PROPOSE (H-06)"
    NIVEAU ||--o{ FILIERE : "SUBDIVISE (RG-04)"
    NIVEAU ||--o{ SPECIALITE : "ORIENTE (RG-05)"
    NIVEAU ||--o{ UNITE_ENSEIGNEMENT : "PROGRAMME"
    UNITE_ENSEIGNEMENT ||--o{ MATIERE : "COMPREND (FON-09)"

    ETUDIANT ||--o{ INSCRIPTION : "SOUSCRIT (RG-01)"
    ANNEE_ACADEMIQUE ||--o{ INSCRIPTION : "POUR_ANNEE"
    NIVEAU ||--o{ INSCRIPTION : "DANS_NIVEAU (RG-02)"
    FILIERE |o--o{ INSCRIPTION : "DANS_FILIERE (RG-02)"
    SPECIALITE |o--o{ INSCRIPTION : "DANS_SPECIALITE (RG-02)"
```

- **Séparation des 5 concepts pédagogiques** (Document 1 §8) : `Cycle` ≠ `Cursus` ≠ `Niveau` ≠ `Filière` ≠ `Spécialité`. Chaque entité reste indépendante et configurable en base sans code en dur.
- **Codes SUP'PTIC conservés tels quels (H-02)** : `ITT3-IR`, `ITT3-RC`, `ITT3-RT` sont stockés sans interprétation sémantique imposée ; `SERES` et `SRM` sont des spécialités du cursus `Ingénieurs`.
- **Rattachement des spécialités (RG-05 / H-06)** : le MCD autorise un rattachement au `CURSUS` (cas retenu par le backend pour `SERES`/`SRM`) ou au `NIVEAU` (option prévue au schéma SQL), avec contrainte d'exclusivité XOR si les deux clés existent.

### 3.3 Évaluation, Planning et Documents

```mermaid
erDiagram
    ENSEIGNANT ||--o{ AFFECTATION : "ASSURE"
    UNITE_ENSEIGNEMENT ||--o{ AFFECTATION : "CONCERNE"
    ANNEE_ACADEMIQUE ||--o{ AFFECTATION : "POUR_ANNEE"

    INSCRIPTION ||--o{ NOTE : "REÇOIT"
    UNITE_ENSEIGNEMENT ||--o{ NOTE : "NOTE_DE"
    NOTE ||--o{ NOTE_HISTORIQUE : "HISTORISE (RG-08)"
    INSCRIPTION ||--o{ RESULTAT : "OBTIENT"
    UNITE_ENSEIGNEMENT |o--o{ RESULTAT : "PAR_UE"

    UNITE_ENSEIGNEMENT ||--o{ CRENEAU : "PLANIFIE"
    ENSEIGNANT ||--o{ CRENEAU : "ANIME (RG-09)"
    GROUPE ||--o{ CRENEAU : "SUIT"
    SALLE ||--o{ CRENEAU : "OCCUPE (RG-10)"

    ETUDIANT |o--o{ DOCUMENT_ACADEMIQUE : "DESTINATAIRE"
    ENSEIGNANT |o--o{ DOCUMENT_ACADEMIQUE : "DESTINATAIRE_EDT"
```

---

## 4. Inventaire des entités conceptuelles (21 entités)

| # | Entité | Domaine | Rôle métier principal |
|---|---|---|---|
| 1 | `UTILISATEUR` | Identité & Accès | Compte de connexion authentifié par JWT |
| 2 | `ROLE` | Identité & Accès | Profil de permissions (`administrateur`, `scolarite`, `enseignant`, `etudiant`) |
| 3 | `ETUDIANT` | Scolarité | Fiche identitaire et état civil de l'étudiant |
| 4 | `ENSEIGNANT` | Scolarité | Fiche signalétique de l'enseignant |
| 5 | `PERSONNEL_ADMINISTRATIF` | Scolarité | Agent administratif de l'établissement |
| 6 | `CYCLE` | Pédagogie | Grand niveau de formation (`Licence`, `Master`) |
| 7 | `CURSUS` | Pédagogie | Voie de formation rattachée à un cycle (`ITT`, `IPT`, `Ingénieurs`, `Administrateurs`) |
| 8 | `NIVEAU` | Pédagogie | Année d'étude d'un cursus (`ITT1`–`ITT3`, `IPT1`–`IPT3`, `IT1`–`IT2`, `ADM1`–`ADM2`) |
| 9 | `FILIERE` | Pédagogie | Subdivision d'un niveau (`ITT3-IR`, `ITT3-RC`, `ITT3-RT`) |
| 10 | `SPECIALITE` | Pédagogie | Orientation de formation (`SERES`, `SRM`, etc.) |
| 11 | `ANNEE_ACADEMIQUE` | Pédagogie | Période universitaire de référence (ex. `2026-2027`) |
| 12 | `SEMESTRE` | Pédagogie | Découpage semestriel (S1, S2) d'une année académique |
| 13 | `UNITE_ENSEIGNEMENT` | Pédagogie | Unité d'enseignement rattachée à un niveau (crédits, coefficient) |
| 14 | `MATIERE` | Pédagogie | Matière constitutive d'une UE unique |
| 15 | `INSCRIPTION` | Inscriptions | Engagement annuel d'un étudiant dans un niveau (et filière/spécialité) |
| 16 | `AFFECTATION` | Inscriptions | Rattachement annuel d'un enseignant à une UE |
| 17 | `NOTE` | Évaluation | Note sur 20 d'une inscription pour une UE (`brouillon` → `publiee` → `verrouillee`) |
| 18 | `NOTE_HISTORIQUE` | Évaluation | Journal immuable des modifications apportées aux notes publiées/verrouillées |
| 19 | `RESULTAT` | Évaluation | Moyenne calculée et décision par UE ou annuelle |
| 20 | `SALLE` | Planning | Salle d'enseignement et sa capacité |
| 21 | `GROUPE` | Planning | Groupe pédagogique rattaché à un niveau |
| 22 | `CRENEAU` | Planning | Séance planifiée (UE, enseignant, groupe, salle, plage horaire) |
| 23 | `NOTIFICATION` | Communication | Message système adressé à un utilisateur (ex. publication de note/planning) |
| 24 | `DOCUMENT_ACADEMIQUE` | Documents | Document PDF officiel émis, numéroté et horodaté |

*(Soit 21 entités de base du cahier des charges + 3 entités de normalisation/traçabilité : `NOTE_HISTORIQUE`, `SALLE`, `GROUPE`.)*

---

## 5. Couverture des règles de gestion (`RG-01` à `RG-14`)

| Règle | Énoncé | Traduction dans le MCD / MLD |
|---|---|---|
| **RG-01** | Un étudiant ne peut avoir qu'une seule inscription active par année académique. | Contrainte d'unicité `(etudiant_id, annee_academique_id)` filtrée `WHERE statut = 'active'` (ou unique sur le couple selon politique de réinscription). |
| **RG-02** | Un étudiant est rattaché à un niveau et, le cas échéant, à une filière et à une spécialité. | `INSCRIPTION` référence obligatoirement `NIVEAU` et facultativement `FILIERE` (cohérente avec le niveau via FK composite) et `SPECIALITE`. |
| **RG-03** | Un niveau appartient à un seul cursus ; un cursus appartient à un seul cycle. | Cardinalités `(1,1)` de `NIVEAU` vers `CURSUS` et de `CURSUS` vers `CYCLE` (`cursus_id NOT NULL`, `cycle_id NOT NULL`). |
| **RG-04** | Une filière appartient à un seul niveau. | Cardinalité `(1,1)` de `FILIERE` vers `NIVEAU` (`niveau_id NOT NULL`). |
| **RG-05** | Une spécialité est rattachée à un cursus ou à un niveau selon la configuration. | `SPECIALITE` liée à `CURSUS` et/ou `NIVEAU` avec contrainte XOR `(cursus_id IS NULL) <> (niveau_id IS NULL)` ou rattachement `CURSUS` (H-06). |
| **RG-06** | Une note est saisie uniquement par un enseignant affecté à l'UE pour l'année en cours. | Existence obligatoire d'un tuple `(enseignant_id, ue_id, annee_academique_id)` dans `AFFECTATION`. |
| **RG-07** | Une note est comprise entre 0 et 20. | Contrainte de domaine `CHECK (valeur >= 0 AND valeur <= 20)`. |
| **RG-08** | Une note publiée ne peut être modifiée que par la scolarité, avec traçabilité. | Entité `NOTE_HISTORIQUE` enregistrant `ancienne_valeur`, `nouvelle_valeur`, auteur et horodatage à chaque modification d'une note `publiee`/`verrouillee`. |
| **RG-09** | Un enseignant ne peut pas occuper deux créneaux qui se chevauchent. | Contrainte temporelle d'exclusion sur `(enseignant_id, plage)` dans `CRENEAU` + vérification applicative. |
| **RG-10** | Une salle ne peut accueillir deux créneaux simultanés. | Contrainte temporelle d'exclusion sur `(salle_id, plage)` dans `CRENEAU` (+ conflit de `GROUPE`). |
| **RG-11** | Un étudiant ne consulte que ses propres notes et documents. | Isolation par `ETUDIANT.utilisateur_id` → `INSCRIPTION.etudiant_id` et filtrage `statut IN ('publiee', 'verrouillee')`. |
| **RG-12** | Tout document académique conserve son numéro et sa date d'émission. | `numero` unique (`UNIQUE NOT NULL`), `date_emission NOT NULL`, et cliché JSON `contenu` figé à l'émission. |
| **RG-13** | Un étudiant ayant des notes n'est jamais supprimé physiquement ; il est désactivé. | Attribut booléen `actif` (`DEFAULT TRUE`) et intégrité référentielle sans `ON DELETE CASCADE` sur `ETUDIANT`. |
| **RG-14** | Les données pédagogiques sont modifiées par l'administrateur uniquement. | Contrôle RBAC applicatif sur les entités `CYCLE`, `CURSUS`, `NIVEAU`, `FILIERE`, `SPECIALITE`. |
