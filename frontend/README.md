# SIGIS — Frontend (React 19 + Vite + Tailwind 4)

Application web du **Système Intégré de Gestion des Informations Scolaires**.

## Démarrage

```powershell
cd frontend
npm install
npm run dev
```

L'application est disponible sur http://127.0.0.1:5173 et communique avec l'API SIGIS définie par `VITE_API_BASE_URL` (par défaut `http://127.0.0.1:8000`).

```powershell
npm run build   # build de production dans dist/
npm run lint    # analyse statique oxlint
npm test        # tests Vitest / Testing Library
```

## Architecture

```
src/
├── assets/images/      Logo typographique SIGIS provisoire
├── components/
│   ├── ui/             Bibliothèque de 19 composants réutilisables
│   ├── layout/         AppLayout, Sidebar responsive, Header avec recherche globale
│   └── common/         Logo, PageHeader, Card
├── contexts/           AuthContext (source de vérité : /api/auth/me), ToastContext
├── data/menus.js       Menus des 5 rôles Backend, dont administratif
├── features/           Modules métier (auth, dashboard, etudiants, notes, ...)
├── hooks/              useApi, useDebounce
├── routes/             ProtectedRoute (contrôle du rôle côté Backend)
├── services/api.js     Client HTTP Bearer, gestion 401/refresh, exports blob
└── utils/              Formatage français, export CSV
```

## Authentification

Aucune simulation : le formulaire appelle `POST /api/auth/login`, puis `GET /api/auth/me` fournit le rôle réel. Le jeton est conservé en `sessionStorage` (jamais le rôle). Les routes protégées vérifient `user.role` issu du Backend ; une réponse 401 déclenche un renouvellement (`/api/auth/refresh`) puis une déconnexion si nécessaire.

## Design system SIGIS

Palette : bleu marine institutionnel (`#102A4C`), bleu royal (`#1D4ED8`), doré (`#C8A24A`), blanc et gris neutres. Sidebar repliable sur mobile, tableaux, cartes statistiques, modales, états vides/erreur, notifications toast, transitions discrètes.
