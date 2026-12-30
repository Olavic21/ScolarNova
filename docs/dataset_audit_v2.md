# Audit du dataset SIGIS_DATASET_V2

Date : 29 décembre 2026

## 1. Résultat de la phase d'audit

La base PostgreSQL actuelle est migrée jusqu'à `b7d8e9f0a1b2`.
Les données existantes sont conservées sans insertion :

| Objet | Comptage actuel |
|---|---:|
| Utilisateurs | 6 |
| Étudiants | 1 |
| Cycles | 0 |
| Cursus | 0 |
| Niveaux | 0 |
| Filières | 0 |
| Années académiques | 0 |
| UE | 0 |
| Enseignants | 0 |
| Inscriptions | 0 |
| Notes | 0 |
| Résultats | 0 |
| Créneaux | 0 |

Le compte étudiant existant a le matricule `DEMO001` et n'est lié à aucun compte utilisateur.
Les comptes nommés `sigis_*` sont des comptes déjà présents dans l'environnement et ne doivent pas être remplacés ni modifiés.

## 2. Matrice de correspondance

| Fichier source | Entités dataset | Table cible SIGIS | Champs confirmés | Transformations | Non applicable ou manque |
|---|---|---|---|---|---|
| `01_INSTITUTION/institution.json` | 1 institution réelle | Aucun modèle institutionnel | `sigle`, `nom_officiel`, `ville`, `pays`, `site_web`, `email` | Stockage possible dans un futur modèle institutionnel | Ne pas insérer dans une table utilisateur ou académique |
| `02_ACADEMIC/cycles.json` | 3 cycles | `cycle` | `code`, `nom` | `nom` → `libelle`; activation automatique à vrai | Certains cycles sont à vérifier |
| `02_ACADEMIC/filieres.json` | 6 filières | `filiere` | `code`, `nom`, `cycle_id` | Créer le niveau/rattachement intermédiaire ; `nom` → `libelle`; `historique` conservé hors schéma | `diplome`, `duree`, `conditions_acces`, `places`, `departement_id`, `historique` non présents |
| `02_ACADEMIC/niveaux.json` | 3 niveaux | `niveau` | `code`, `nom` | `nom` → `libelle`; rattachement à un `cursus` compatible | Le modèle exige `cursus_id`, absent du fichier |
| `02_ACADEMIC/annees_academiques.json` | 3 années | `annee_academique` | `libelle` | `libelle` → `code`; acte `actif` calculé | Informations calendaires sans colonne cible |
| `02_ACADEMIC/specialites.json` | 1 entrée non documentée | `specialite` | Aucune correspondance certaine | Non importée | La donnée annonce explicitement qu'il n'existe aucune spécialité officielle confirmée |
| `02_ACADEMIC/unites_enseignement.json` | 0 UE | `unite_enseignement` | Aucune | Aucun import | Fichier vide |
| `03_PERSONNEL/enseignants_demo.json` | 8 enseignants fictifs | `enseignant` | `id`, `nom`, `prenom`, `email` | Ignorer les comptes; créer uniquement les fiches si le périmètre démo est approuvé | Aucun mot de passe ou compte fictif n'est à importer |
| `03_PERSONNEL/enseignants_reels.json` | 0 | `enseignant` | Aucune | Aucun import | Fichier vide |
| `03_PERSONNEL/personnel_administratif_reel.json` | 0 | `personnel_administratif` | Aucune | Aucun import | Fichier vide |
| `05_DEMO_DATA/ue_demo.json` | 36 UE fictives | `unite_enseignement` | `code`, `intitule`, `niveau_id`, `credits`, `coefficient` absent | `intitule` → `libelle`; `niveau_id` transformé en ID SQL; coefficient calculé uniquement si règle acceptée | `filiere_id`, `semestre`, `volume_horaire`, `regles_validation` sans colonnes cibles |
| `05_DEMO_DATA/etudiants.json` | 84 étudiants fictifs | `etudiant` | `matricule`, `nom`, `prenom`, `email`, `date_naissance`, `lieu_naissance`, `filiere_id`, `niveau_id`, `annee_academique_id` | Transformer les dates ISO; conserver `specialite` uniquement si un objet cible existe | `adresse`, `telephone`, `sexe`, `statut`, `specialite` texte n'ont pas de correspondance directe |
| `05_DEMO_DATA/inscriptions.json` | 125 inscriptions fictives | `inscription` | `etudiant_id`, `niveau_id`, `annee_academique_id`, `statut` | Résoudre les identifiants dataset vers les ID PostgreSQL | `filiere_id`, `type_inscription`, `date_inscription` sans colonnes cibles |
| `05_DEMO_DATA/notes.json` | 504 notes fictives | `note` | `etudiant_id`, `ue_id`, `moyenne_ue`, `semestre` | Trouver l'inscription par étudiant/année; UE/note; statut de démonstration | `note_cc`, `note_tp`, `note_examen`, pondération et crédits obtenus n'ont pas de colonnes cibles |
| `05_DEMO_DATA/resultats.json` | 168 résultats fictifs | `resultat` | `etudiant_id`, `annee_academique_id`, `moyenne_semestre`, `decision`, `semestre` | Résultat annuel avec `ue_id=NULL`; moyenne transformée en décimal | Clé UE absente pour les bilans semestriels; crédits sans colonnes cibles |
| `05_DEMO_DATA/emplois_du_temps.json` | 36 créneaux fictifs | `creneau` | `ue_id`, `enseignant_id`, `jour`, `heure_debut`, `duree_h`, `salle_id` | Convertir jour texte en date par année; calculer `fin`; créer `groupe` fictif; publier ou garder brouillon | Pas de table `salle`; le jour n'est pas une date ISO |
| `05_DEMO_DATA/salles.json` | 8 salles fictives | `creneau.salle` | `nom` | Conserver le nom dans le champ texte `creneau.salle` | Pas de table ni clé étrangère de salle |
| `05_DEMO_DATA/notifications.json` | 5 notifications fictives | `notification` | `titre`, `type`, `destinataire_role`, `date`, `mention` | Créer pour les comptes de démonstration uniquement, avec catégorisation | Le rôle ne désigne pas un compte unique |
| `04_DOCUMENTS/actualites.json` | 2 | Aucun modèle | Aucun | Aucun import | Ne pas mapper à `document_emis` |
| `04_DOCUMENTS/documents_institutionnels.json` | 7 | Aucun modèle | Aucun | Aucun import | Ne pas mapper à `document_emis` |
| `06_SOURCES/*.json`, `*.csv` | 9 sources | Aucun modèle | Métadonnées de sources | Aucun import | Aucun modèle de provenance institutionnelle |
| `08_EXPORT/sigis_dataset.xlsx` | Exports consolidés | Aucun | Aucun | Ne pas réimporter | Fichiers dérivés; privilégier les JSON/CSV sources |

## 3. Classification des données

### Réelles ou institutionnelles

- Institution `SUP'PTIC`.
- Cycles, filières, niveaux et années académiques qui portent les niveaux de confiance `confirme` ou `a_verifier`.
- Les lignes TT/CPT sont indiquées comme historiques.
- Les lignes IT/APT et les cycles INIT/MASTER sont à vérifier.

### À vérifier

- Cycle MASTER.
- Cycle INIT.
- IT/APT.
- Institution et liens Buea/Yaoundé.
- Toute donnée institutionnelle sans champ `source_id` ou avec `niveau_confiance=a_verifier`.

### Historiques

- Filières TT et CPT avec `historique=true`.
- Les dénominations historiques de SUP'PTIC ne doivent pas devenir des entités courantes.

### Fictives

- Tous les fichiers du dossier `05_DEMO_DATA`.
- Les enseignants démo.
- Les UE démo.
- Les étudiants, inscriptions, notes, résultats, emplois du temps, salles et notifications démo.
- Les règles de pondération 30/50/20 et le seuil 10/20 sont uniquement des règles de démonstration.

## 4. Contraintes détectées

- Aucun modèle institutionnel dédié n'existe.
- Aucun modèle semestre dédié n'existe.
- Aucun modèle salle dédié n'existe.
- `inscription` exige une année, un niveau et un étudiant, avec unicité `(etudiant_id, annee_id)`.
- `inscription.filiere_id` n'existe pas.
- `unite_enseignement` exige un niveau et possède un `coefficient`.
- `ue_demo` possède un `semestre` textuel sans table de semestre.
- `note` exige une inscription, une UE et un utilisateur auteur.
- `note` impose `0 <= valeur <= 20` et une contrainte unique `(inscription_id, ue_id)`.
- `creneau` exige une date réelle et des horaires `fin > debut`.
- `creneau` exige une UE, un enseignant et une année.
- Le dataset contient des créneaux sur des jours textuels, sans date ISO.
- `resultat` impose une moyenne entre 0 et 20.
- Les notifications exigent un utilisateur précis, alors que le dataset donne seulement un rôle destinataire.
- Les comptes fictifs ne doivent pas être créés avec des mots de passe faibles.

## 5. Contrôles préliminaires du dataset

| Contrôle | Résultat |
|---|---|
| Identifiants dupliqués | Aucun dans les fichiers analysés |
| Étudiants orphelins dans les inscriptions | Aucun |
| Créneaux incomplets | Aucun |
| Notes hors UE | À valider après résolution des IDs vers PostgreSQL |
| Notes hors plage 0-20 | À tester lors de l'import |
| Références étudiants/UE/enseignants | Toutes les listes principales sont cohérentes dans les exports JSON |
| Comptes fictifs | Aucun mot de passe présent |

## 6. Décisions d'import recommandées

1. Importer uniquement les filières historiques avec un statut hors période active si elles sont conservées.
2. Importer les cycles/niveaux/filières institutionnelles confirmées ou à vérifier, mais conserver leur niveau de confiance hors du schéma actuel jusqu'à l'ajout d'un modèle de provenance.
3. Importer les UE démo uniquement dans un périmètre explicitement isolé de démonstration.
4. Ne pas importer de comptes utilisateurs pour les enseignants/étudiants fictifs sans mécanisme sécurisé.
5. Ajouter des métadonnées de provenance dans le journal d'import ou dans un rapport, sans modifier arbitrairement les clés primaires.
6. Ne pas importer `institution`, `semestres`, `salles`, `actualités`, `documents institutionnels`, `sources` et `spécialités non documentées` tant qu'un modèle ou une règle cible n'existe pas.

## 7. Aucun changement de base effectué

Cette section décrivait l'état initial de l'audit. Les entités sûres ont ensuite été importées par le script dédié, en conservant toutes les données existantes.

## 8. Intégration complète

Après ajout de la migration additive `c2d3e4f5a6b7`, les données suivantes ont été intégrées :

- 84 étudiants fictifs et 8 enseignants fictifs.
- 125 inscriptions, 504 notes, 168 résultats et 36 créneaux.
- 36 UE, 36 affectations, 8 salles et 420 notifications.
- 1 institution, 9 sources, 2 semestres, 2 actualités et 7 documents institutionnels.
- 3 cycles, 3 cursus, 4 niveaux, 6 filières et 3 années académiques.

Le compte `sigis_etudiant` est relié à `ETU-001` / `DEMO-SYN-00001`.
Les comptes démo créés sont désactivés et utilisent un hash impraticable, sans mot de passe connu.
