# App #2 — Budget Tracking & Preparation

Commune de Ouled Haffouz — Transparence budgétaire (open-data) + workflow prévisionnel N+1.

## Stack

- **Backend:** Node.js 18+ / Express / PostgreSQL / JWT / PDFKit / ExcelJS
- **Frontend:** React 18 / Vite / TailwindCSS / Recharts

## Structure

```
app2-budget/
├── server/                      → Express API (port 3002)
│   ├── server.js
│   ├── db/schema.sql
│   └── routes/
│       ├── public.js            → Open-data (no auth): commune, recettes, dépenses, indicateurs, export
│       ├── auth.js
│       ├── articles.js          → Budget articles CRUD
│       ├── entries.js           → Budget entries + ADAB import
│       ├── users.js             → User management
│       ├── previsionnel.js      → N+1 workflow (6 levels)
│       ├── admin.js             → Commune profile, directions, commissions
│       └── exportPdf.js         → PDF + Excel export
└── client/                      → React app (port 5174 in dev)
    └── src/pages/
        ├── public/              → Home, Recettes, Dépenses, Indicateurs (no auth)
        ├── admin/               → Login, Dashboard, Articles, ImportAdab, Users, Commune
        └── prep/                → Service, Commission, Bureau, Conseil, Tutelle
```

## Setup

### 1. Database

```bash
createdb hafouz_budget
```

### 2. Backend

```bash
cd server
cp .env.example .env          # edit DATABASE_URL
npm install
npm run migrate               # schema + seed admin + articles + commune_info
npm run dev                   # API on :3002
```

### 3. Seed sample data (optional but recommended)

```bash
psql -d hafouz_budget -f db/seed_sample.sql
```

This adds 5 years of budget entries and N+1 workflow rows in all 6 statut states.

### 4. Frontend

```bash
cd client
npm install
npm run dev                   # http://localhost:5174
```

## Roles & default users

| Email | Password | Role |
|---|---|---|
| admin@haffouz.tn | admin123 | admin |
| responsable1@haffouz.tn | test1234 | responsable |
| commission@haffouz.tn | test1234 | commission_financiere |
| bureau@haffouz.tn | test1234 | bureau_conseil |
| conseil@haffouz.tn | test1234 | conseil |
| tutelle@haffouz.tn | test1234 | tutelle |

## N+1 Workflow

```
Service (responsable)  →  soumis
Commission financière  →  commission
Bureau du conseil      →  bureau
Conseil municipal      →  conseil  (+ PDF/Excel export)
Tutelle                →  approuvé (+ PDF final tutelle format)
```

## Key endpoints

| | |
|---|---|
| `GET /api/public/commune` | Commune info (no auth) |
| `GET /api/public/budget/recettes` | 5-year revenue data |
| `GET /api/public/indicateurs` | 5 financial KPIs |
| `GET /api/public/export/excel` | Excel download |
| `POST /api/entries/import-adab` | ADAB flat file import |
| `POST /api/previsionnel/init` | Initialize N+1 articles |
| `POST /api/previsionnel/:id/submit` | Advance workflow |
| `GET /api/export/budget-previsionnel` | PDF export |
| `GET /api/export/budget-excel` | Excel export |

## Features implemented

- [x] Public open-data dashboard (commune info, 5-year charts, 5 KPIs)
- [x] Excel + CSV export (public, no auth)
- [x] ADAB flat-file import (admin)
- [x] Budget articles management (nomenclature N°52)
- [x] N+1 workflow — all 6 levels with role-based access
- [x] Montant override at each workflow level
- [x] PDF budget prévisionnel (tutelle format)
- [x] Excel budget prévisionnel with color-coded types
- [x] Monthly breakdown with Recharts line charts
- [x] User & direction management

## Terminal surprise

```bash
npm start
#  ☕  App #2 — Budget — port :3002
#  🎂  Votre café et votre gâteau seront prêts dans 3 min.
```
