# App #1 — Tax & Census Management

Commune de Ouled Haffouz — gestion des taxes communales (TCL, OPVP, TP, CONM, Location).

## Stack

- **Backend:** Node.js 18+ / Express / PostgreSQL / JWT / PDFKit
- **Frontend:** React 18 / Vite / TailwindCSS / Recharts

## Structure

```
app1-taxes/
├── server/        → Express API (port 3001)
│   ├── server.js
│   ├── db/schema.sql
│   ├── routes/    → auth, locals, taxes, titres, quittances, print, stats, admin
│   └── middleware/auth.js
└── client/        → React app (port 5173 in dev)
    └── src/pages/ → Login, Dashboard, Locals, Taxes, Titres, Recettes, Impressions, Stats, Admin
```

## Setup

### 1. Database

Create a PostgreSQL database:

```bash
createdb haffouz_taxes
```

### 2. Backend

```bash
cd server
cp .env.example .env       # edit DATABASE_URL and JWT_SECRET
npm install
npm run migrate            # applies schema.sql + seeds admin + barèmes
npm run dev                # or: npm start
```

API on `http://localhost:3001`.

Default admin: `admin@haffouz.tn` / `admin123`.

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

App on `http://localhost:5173`. Vite proxies `/api` → backend.

## Production build

```bash
cd client && npm run build     # output in client/dist
cd ../server && npm start      # serve API; nginx serves client/dist + proxies /api
```

See the root `TECHNICAL_SPEC.md` for nginx/PM2 deployment on the ATI VM.

## Features implemented

- [x] Auth (JWT) + role-based access (admin, agent_saisie, receveur, superviseur)
- [x] CRUD locaux commerciaux + photo upload
- [x] TCL, OPVP, TP, CONM, Location avec auto-calcul via barèmes
- [x] Génération automatique des titres de perception
- [x] Encaissement + quittances numérotées
- [x] État journalier + récapitulatif
- [x] PDF: avis d'imposition, quittance, rôle de suivi, rôle complémentaire
- [x] Dashboard avec taux de recouvrement + graphiques
- [x] Statistiques: prévisionnel vs réalisé, comparaison pluriannuelle
- [x] Gestion utilisateurs et articles budgétaires (admin)
- [x] Export CSV des locaux
