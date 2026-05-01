# App #3 — Field Census (Tablet PWA)

Commune de Ouled Haffouz — Progressive Web App for field agents doing on-site tax recensement. Works fully offline, auto-syncs when online.

## Stack

- **Backend:** Node.js 18+ / Express / PostgreSQL / JWT / Multer
- **Frontend:** React 18 / Vite / TailwindCSS / vite-plugin-pwa / idb (IndexedDB)

## Structure

```
app3-terrain/
├── server/                      → Express API (port 3003)
│   ├── server.js
│   ├── db/{schema.sql,migrate.js,seed_sample.sql}
│   └── routes/
│       ├── auth.js              → JWT login
│       ├── baremes.js           → Rate table (offline-cacheable)
│       ├── sessions.js          → Census sessions
│       ├── locaux.js            → Submit one local + bulk sync + photo upload
│       └── supervisor.js        → Supervisor stats + map points
└── client/                      → React PWA (port 5175 dev)
    └── src/
        ├── lib/
        │   ├── db.js            → IndexedDB wrapper (idb)
        │   ├── calc.js          → Offline tax calculation
        │   └── sync.js          → Bulk sync + auto-sync on reconnect
        └── pages/
            ├── Login.jsx
            ├── Home.jsx         → Counters, start session, manual sync
            ├── CensusNew.jsx    → 3-step form (info → mesures → calcul)
            ├── CensusList.jsx   → My saisies with ⏳/✅/❌ status
            └── Supervisor.jsx   → All agents, totals, recent activity
```

## Setup (development)

### 1. Database

```bash
createdb hafouz_terrain
```

### 2. Backend

```bash
cd server
cp .env.example .env          # edit DATABASE_URL
npm install
npm run migrate               # schema + admin + default barèmes
npm run dev                   # :3003
```

### 3. Seed sample data (optional)

```bash
psql -d hafouz_terrain -f db/seed_sample.sql
```

### 4. Frontend

```bash
cd client
npm install
npm run dev                   # http://localhost:5175
```

> **PWA icons**: place `icon-192.png` (192×192) and `icon-512.png` (512×512) in `client/public/` before running `npm run build`. In dev mode the app works without them.

## Default users

| Email | Password | Role |
|---|---|---|
| admin@haffouz.tn | admin123 | admin |
| agent1@haffouz.tn | test1234 | agent_terrain (Centre-ville) |
| agent2@haffouz.tn | test1234 | agent_terrain (Zone industrielle) |
| agent3@haffouz.tn | test1234 | agent_terrain (Quartier Nord) |
| superviseur@haffouz.tn | test1234 | superviseur_terrain |

## How it works (offline-first)

1. On login the PWA downloads `/api/terrain/baremes` → cached in IndexedDB (`kv` store) + SW runtime cache.
2. Each form save goes straight to IndexedDB (`locaux` store) with `sync_status='pending'`.
3. If online, `syncPending()` fires immediately and POSTs a bulk `/locaux/sync`. Successful items get `sync_status='synced'`.
4. If offline, the record stays in the queue. An `online` event listener triggers auto-sync when connectivity returns.
5. Tax amounts are calculated client-side from the cached barèmes — the agent sees the estimate instantly, even in a building basement with no signal.

## Features implemented

- [x] Installable PWA (manifest + service worker via vite-plugin-pwa)
- [x] Offline IndexedDB queue with per-record sync status (⏳ / ✅ / ❌)
- [x] Auto-sync on network restore
- [x] GPS capture (navigator.geolocation)
- [x] Camera photo capture (`<input capture="environment">`)
- [x] 3-step tablet-optimized form
- [x] Instant tax calculation offline (TCL + OPVP + TP)
- [x] Supervisor dashboard: per-agent counters, recent saisies, totals
- [x] Production hardened (helmet, compression, CORS lock, graceful shutdown)

## Production deployment

See [PRODUCTION.md](./PRODUCTION.md). **HTTPS is mandatory** — service workers refuse to register on plain HTTP.

## Syncing to App #1 (taxes DB)

`recensement_locaux` rows have `synced_to_taxes` and `taxes_local_id` columns for when the commune later promotes terrain saisies into the official `locals` table of App #1. The integration script is out of scope here — it can be an admin-triggered SQL `INSERT ... FROM recensement_locaux` run once the data is validated.
