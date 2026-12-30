# Audit UI/UX et authentification — Mission logo SIGIS

Date : 30 décembre 2026

## État avant intégration des portails

- React 19 + Vite + Tailwind CSS 4.
- Une seule route de connexion : `/connexion`.
- Le formulaire générique accepte tous les rôles.
- `AuthContext` charge `GET /api/auth/me` après le login.
- `ProtectedRoute` vérifie le rôle renvoyé par le Backend.
- `ESPACES` redirige administrateur, scolarité, enseignant, étudiant et administratif.
- La sidebar est responsive mais utilise un symbole textuel provisoire.
- Le dashboard affiche des données réelles et possède des états vides.

## Backend avant intégration des portails

- `POST /api/auth/login` accepte uniquement `username` et `password`.
- Les utilisateurs sont mono-rôle dans `utilisateur.role`.
- Les rôles existants sont : administrateur, scolarité, enseignant, étudiant, administratif.
- `/api/auth/me` fournit la source de vérité du rôle.
- Les endpoints sensibles utilisent `require_roles` ou `get_current_user`.
- JWT en Bearer avec refresh et logout.
- Limitation des tentatives de connexion.

## Risques identifiés

1. Aucun contrôle Backend du portail demandé.
2. Un étudiant peut utiliser le formulaire de gestion.
3. Un utilisateur de gestion peut utiliser le formulaire étudiant.
4. Une seule route `/connexion` ne sépare pas les parcours.
5. Le logo actuel est une version SVG provisoire.
6. Les états de visibilité du mot de passe et de mémorisation ne sont pas présents.
7. La page actuelle ne propose pas de page d'accueil permettant le choix de l'espace.

## Décisions retenues

- Ajouter un champ optionnel `portal` au login pour préserver le contrat historique.
- Définir `portal=gestion` pour administrateur, scolarité, enseignant et administratif.
- Définir `portal=etudiant` uniquement pour le rôle étudiant.
- Refuser les mauvais portails avec `403`.
- Conserver `POST /api/auth/login` compatible sans champ `portal`.
- Ajouter `/api/auth/login/gestion` et `/api/auth/login/etudiant` comme endpoints explicites.
- Utiliser `/connexion`, `/connexion/gestion` et `/connexion/etudiant`.
- Conserver les redirections existantes vers les cinq rôles.
- Utiliser l'image officielle comme ressource centralisée.
- Préférer `sessionStorage` par défaut et `localStorage` uniquement si « Se souvenir de moi » est choisi.

## Intégration réalisée

- `/connexion` présente le choix entre l'espace de gestion et l'espace étudiant.
- `/connexion/gestion` et `/connexion/etudiant` affichent des formulaires dédiés, avec retour au choix, visibilité du mot de passe et mémorisation facultative.
- Le Backend impose le portail choisi et renvoie `403` si le rôle du compte ne correspond pas. Les redirections Frontend sont ensuite déterminées par le rôle retourné par `/api/auth/me`.
- Un renouvellement de session conserve le choix de mémorisation du navigateur.
- Les tests couvrent les accès incompatibles côté API, ainsi que le choix du portail, la connexion étudiant, la redirection par rôle et le refus explicite dans l'interface.
- Un compte étudiant ne peut plus être créé par `POST /api/users` ni converti en rôle de gestion : il doit toujours être lié à une fiche étudiant.
- L'administration et la scolarité peuvent créer une fiche et son compte étudiant dans une transaction (`POST /api/etudiants/avec-compte`), ou provisionner un compte sur une fiche existante (`POST /api/etudiants/{id}/compte`).
- Seul l'administrateur peut créer des comptes de gestion via `POST /api/users`.

## Comptes présents avant l'import du dataset

Vérification en lecture seule de PostgreSQL le 30 décembre 2026. La table utilisateur ne conserve pas de date de création ; les documents d'audit historiques et la photographie courante ne permettent donc pas d'établir avec certitude la date exacte de création de chaque compte. La première analyse de la base citait `admin` et `scol1` ; la photographie avant import conservée dans l'audit indique également des comptes `sigis_*`. Les six comptes non-dataset actuellement vérifiés sont :

| Identifiant | Rôle enregistré | État | Portail autorisé | Observation |
|---|---|---|---|---|
| `admin` | administrateur | actif | Gestion | Présent dans l'audit initial |
| `scol1` | scolarite | actif | Gestion | Présent dans l'audit initial |
| `sigis_admin` | administrateur | actif | Gestion | Compte antérieur au dataset |
| `sigis_scolarite` | scolarite | actif | Gestion | Compte antérieur au dataset |
| `sigis_enseignant` | enseignant | actif | Gestion | Pas de fiche enseignant liée dans la photographie vérifiée |
| `sigis_etudiant` | etudiant | actif | Étudiant | Lié à `ETU-001` / `DEMO-SYN-00001`, fiche de démonstration synthétique |

Les contrôles de portail correspondent déjà aux rôles enregistrés : aucun mot de passe ni rôle de ces comptes n'a été changé. Le rôle `administratif` existe, mais aucun compte initial de ce rôle n'a été trouvé dans cette photographie. Les 91 comptes `demo.*` du dataset sont désactivés (83 étudiants et 8 enseignants) et ne sont pas des comptes initiaux utilisables.

Les identifiants sont documentés pour aider à reconnaître les comptes, pas pour déclarer leurs mots de passe valides. Les mots de passe/hashs n'ont pas été lus ni testés ; les accès existants restent sous les secrets déjà détenus par leurs utilisateurs.

## Règles opérationnelles des comptes

1. Un administrateur crée les comptes de gestion (administrateur, scolarité, enseignant ou administratif) depuis « Comptes et rôles ».
2. L'administration ou la scolarité peut créer un dossier étudiant et cocher « Créer aussi le compte de connexion étudiant ». Le compte actif utilise le rôle `etudiant` et est lié à cette fiche dans la même transaction.
3. Pour un dossier existant actif sans compte, ouvrir « Détail » puis créer l'accès. Un dossier inactif ne peut pas recevoir de nouveau compte.
4. Les identifiants étudiants ne sont pas fournis par auto-inscription publique : le backend ne dispose pas de vérification email/OTP et ne doit pas permettre de réclamer le dossier d'une autre personne à partir d'un matricule seul.
5. Ne jamais transmettre un mot de passe initial dans la documentation, les journaux ou les notifications en clair. Le faire parvenir directement par un canal sécurisé.
