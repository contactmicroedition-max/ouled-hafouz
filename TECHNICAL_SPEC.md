# 🏛️ Commune de Ouled Haffouz — Technical Specification
## Municipal Digital Platform — 3 Web Applications

> **Company:** MICROEDITION  
> **Client:** Commune de Ouled Haffouz, Sidi Bouzid, Tunisia  
> **Stack Decision:** Your choice — but must be WEB-based, hosted on ATI VM (Linux server)  
> **Deadline:** 60 days from contract start

---

## 📐 Recommended Tech Stack

```
Frontend:   React 18 + Vite + TailwindCSS
Backend:    Node.js (Express) OR Laravel (PHP) — your choice
Database:   PostgreSQL
Auth:       JWT tokens
Hosting:    Linux VM at ATI (Agence Tunisienne d'Internet)
Mobile:     PWA (Progressive Web App) for tablet use on terrain
```

---

## 🗂️ Project Structure

```
/
├── app1-taxes/          → App #1: Tax & Census Management
├── app2-budget/         → App #2: Budget Tracking & Preparation
├── app3-terrain/        → App #3: Field Census (tablet PWA)
├── shared/
│   ├── auth/            → Shared JWT auth middleware
│   ├── db/              → Database connection & migrations
│   └── types/           → Shared TypeScript interfaces
└── nginx.conf           → Reverse proxy config for ATI VM
```

---

---

# 📱 APP #1 — Tax & Census Management
### `app1-taxes/`
> Manages TCL, OPVP, TP, CONM taxes and rental contracts for all commercial premises.

---

## Database Schema — App #1

```sql
-- Core entity: the commercial premise (local)
CREATE TABLE locals (
  id              SERIAL PRIMARY KEY,
  nom_commercial  VARCHAR(200),
  nom_gerant      VARCHAR(200),
  prenom_gerant   VARCHAR(200),
  cin_gerant      VARCHAR(20),
  telephone       VARCHAR(20),
  nom_proprietaire VARCHAR(200),
  adresse         TEXT,
  numero_rue      VARCHAR(50),
  zone            VARCHAR(100),
  activite        VARCHAR(200),
  photo_url       VARCHAR(500),
  latitude        DECIMAL(10,8),
  longitude       DECIMAL(11,8),
  matricule_fiscal VARCHAR(50),
  date_creation   TIMESTAMP DEFAULT NOW(),
  actif           BOOLEAN DEFAULT TRUE
);

-- TCL: Taxe sur les établissements à caractère industriel et commercial
CREATE TABLE tcl (
  id              SERIAL PRIMARY KEY,
  local_id        INTEGER REFERENCES locals(id),
  superficie_m2   DECIMAL(10,2),
  taux_reference  DECIMAL(10,3),  -- montant par m2 selon décision municipale
  montant_annuel  DECIMAL(10,3),  -- calculé automatiquement
  annee           INTEGER,
  date_maj        TIMESTAMP DEFAULT NOW()
);

-- OPVP: Occupation provisoire de la voie publique
CREATE TABLE opvp (
  id              SERIAL PRIMARY KEY,
  local_id        INTEGER REFERENCES locals(id),
  longueur_m      DECIMAL(8,2),
  largeur_m       DECIMAL(8,2),
  superficie_m2   DECIMAL(10,2) GENERATED ALWAYS AS (longueur_m * largeur_m) STORED,
  taux_reference  DECIMAL(10,3),
  montant_annuel  DECIMAL(10,3),
  nb_jours        INTEGER DEFAULT 365,
  annee           INTEGER,
  date_maj        TIMESTAMP DEFAULT NOW()
);

-- TP: Taxe publicitaire (enseignes, vitrines, rideaux)
CREATE TABLE tp (
  id              SERIAL PRIMARY KEY,
  local_id        INTEGER REFERENCES locals(id),
  type_enseigne   VARCHAR(50),  -- 'enseigne'|'vitrine'|'rideau'|'panneau'
  longueur_m      DECIMAL(8,2),
  largeur_m       DECIMAL(8,2),
  superficie_m2   DECIMAL(10,2) GENERATED ALWAYS AS (longueur_m * largeur_m) STORED,
  taux_reference  DECIMAL(10,3),
  montant_annuel  DECIMAL(10,3),
  annee           INTEGER,
  date_maj        TIMESTAMP DEFAULT NOW()
);

-- CONM: Conventions enlèvement ordures non ménagères
CREATE TABLE conm (
  id              SERIAL PRIMARY KEY,
  local_id        INTEGER REFERENCES locals(id),
  frequence_semaine INTEGER,
  montant_mensuel DECIMAL(10,3),
  montant_annuel  DECIMAL(10,3),
  date_debut      DATE,
  date_fin        DATE,
  annee           INTEGER
);

-- Locations: rental contracts for municipal properties
CREATE TABLE locations (
  id              SERIAL PRIMARY KEY,
  local_id        INTEGER REFERENCES locals(id),
  loyer_mensuel   DECIMAL(10,3),
  loyer_annuel    DECIMAL(10,3),
  date_debut      DATE,
  date_fin        DATE,
  annee           INTEGER
);

-- Titres de perception (tax bills)
CREATE TABLE titres_perception (
  id              SERIAL PRIMARY KEY,
  local_id        INTEGER REFERENCES locals(id),
  type_taxe       VARCHAR(20),  -- 'TCL'|'OPVP'|'TP'|'CONM'|'LOCATION'
  reference_taxe_id INTEGER,    -- FK to tcl/opvp/tp/conm/locations
  article_budgetaire VARCHAR(50),
  montant_annuel  DECIMAL(10,3),
  arrieres        DECIMAL(10,3) DEFAULT 0,
  montant_total   DECIMAL(10,3),
  annee           INTEGER,
  statut          VARCHAR(20) DEFAULT 'emis',  -- 'emis'|'paye'|'partiel'|'annule'
  date_emission   TIMESTAMP DEFAULT NOW(),
  created_by      INTEGER REFERENCES users(id)
);

-- Quittances (payment receipts)
CREATE TABLE quittances (
  id              SERIAL PRIMARY KEY,
  titre_id        INTEGER REFERENCES titres_perception(id),
  numero_quittance VARCHAR(50) UNIQUE,
  montant_paye    DECIMAL(10,3),
  mode_paiement   VARCHAR(20),  -- 'espece'|'cheque'|'virement'
  reference_cheque VARCHAR(100),
  date_paiement   TIMESTAMP DEFAULT NOW(),
  encaisse_par    INTEGER REFERENCES users(id)
);

-- Users & roles
CREATE TABLE users (
  id              SERIAL PRIMARY KEY,
  nom             VARCHAR(100),
  prenom          VARCHAR(100),
  email           VARCHAR(200) UNIQUE,
  password_hash   VARCHAR(255),
  role            VARCHAR(30),  -- 'admin'|'agent_saisie'|'receveur'|'superviseur'|'terrain'
  articles_autorises TEXT[],    -- array of authorized budget articles
  actif           BOOLEAN DEFAULT TRUE
);
```

---

## API Routes — App #1

```
AUTH
POST   /api/auth/login
POST   /api/auth/logout

LOCALS (premises)
GET    /api/locals                     → list all with filters
POST   /api/locals                     → create new local
GET    /api/locals/:id                 → get single local + all taxes
PUT    /api/locals/:id                 → update local
DELETE /api/locals/:id                 → soft delete (actif=false)
POST   /api/locals/:id/photo           → upload facade photo

TCL
GET    /api/locals/:id/tcl             → get TCL for a local
POST   /api/locals/:id/tcl             → create/update TCL data
GET    /api/tcl/bareme                 → get municipal rate table

OPVP
GET    /api/locals/:id/opvp
POST   /api/locals/:id/opvp

TP (Taxe Publicitaire)
GET    /api/locals/:id/tp
POST   /api/locals/:id/tp              → can have multiple rows (enseigne + vitrine etc.)
DELETE /api/tp/:id

CONM
GET    /api/locals/:id/conm
POST   /api/locals/:id/conm

LOCATIONS
GET    /api/locals/:id/location
POST   /api/locals/:id/location

TITRES DE PERCEPTION
GET    /api/titres                     → list with filters (annee, statut, type)
POST   /api/titres/generate            → auto-generate all titres for year
GET    /api/titres/:id
PUT    /api/titres/:id/annuler

QUITTANCES
POST   /api/quittances                 → record a payment
GET    /api/quittances/journalier      → daily report
GET    /api/quittances/recap           → recap by budget article
PUT    /api/quittances/:id/annuler
GET    /api/quittances/:id/duplicate   → duplicate quittance

IMPRESSIONS (PDF generation)
GET    /api/print/role-suivi           → follow-up roll PDF
GET    /api/print/role-complementaire  → supplementary roll PDF
GET    /api/print/avis/:local_id       → notice for one local
GET    /api/print/quittance/:id        → quittance PDF

STATISTIQUES
GET    /api/stats/recouvrement         → recovery rate by month/year
GET    /api/stats/comparaison          → year-over-year comparison
GET    /api/stats/previsions           → actual vs forecast
```

---

## Frontend Pages — App #1

```
/login                         → Login page

/dashboard                     → Main dashboard with stats widgets:
                                  - Total premises count
                                  - Recovery rate gauge
                                  - Monthly revenue chart (bar)
                                  - Unpaid notices list

/locals                        → Searchable list of all premises
                                  Filters: zone, activite, statut, annee
                                  Export: Excel, CSV

/locals/new                    → Add new premise form
/locals/:id                    → Premise detail page with tabs:
                                  [Info Générale] [TCL] [OPVP] [TP] [CONM] [Location] [Titres]

/taxes/tcl                     → TCL management table
/taxes/opvp                    → OPVP management table  
/taxes/tp                      → TP management table
/taxes/bareme                  → Edit municipal rate tables (admin only)

/titres                        → List all titres de perception
/titres/generate               → Generate titres for selected year

/recettes                      → Agent interface: search local → encaissement
/recettes/journalier           → Daily states (receveur only)
/recettes/recap                → Recap by budget article

/impressions                   → Print center:
                                  - Rôle de suivi
                                  - Rôle complémentaire
                                  - Avis batch print
                                  - Quittances

/stats                         → Statistics & charts dashboard

/admin/users                   → Manage users and permissions (admin only)
/admin/articles                → Budget articles configuration
```

---

---

# 💰 APP #2 — Budget Tracking & Preparation
### `app2-budget/`
> Two-part app: public dashboard (Open Data) + back office for budget prep workflow.

---

## Database Schema — App #2

```sql
-- Commune identity
CREATE TABLE commune_info (
  id              SERIAL PRIMARY KEY,
  nom             VARCHAR(200),
  gouvernorat     VARCHAR(100),
  logo_url        VARCHAR(500),
  population      INTEGER,
  coordonnees     TEXT,
  email           VARCHAR(200),
  telephone       VARCHAR(50)
);

-- Budget articles (nomenclature per arrêté N°52 - Jan 2020)
CREATE TABLE articles_budgetaires (
  id              SERIAL PRIMARY KEY,
  code            VARCHAR(20),
  libelle         TEXT,
  type            VARCHAR(10),  -- 'recette'|'depense'
  annee           INTEGER,
  section         VARCHAR(100),
  chapitre        VARCHAR(100),
  article         VARCHAR(100)
);

-- Budget entries: previsionnel and realise
CREATE TABLE budget_entries (
  id              SERIAL PRIMARY KEY,
  article_id      INTEGER REFERENCES articles_budgetaires(id),
  annee           INTEGER,
  mois            INTEGER,  -- 1-12 for monthly breakdown, NULL for annual
  montant_previsionnel DECIMAL(15,3) DEFAULT 0,
  montant_realise      DECIMAL(15,3) DEFAULT 0,
  source          VARCHAR(20) DEFAULT 'manuel',  -- 'manuel'|'adab'
  updated_at      TIMESTAMP DEFAULT NOW(),
  updated_by      INTEGER REFERENCES budget_users(id)
);

-- Budget preparation workflow: N+1
CREATE TABLE budget_previsionnel (
  id              SERIAL PRIMARY KEY,
  article_id      INTEGER REFERENCES articles_budgetaires(id),
  annee_cible     INTEGER,
  responsable_id  INTEGER REFERENCES budget_users(id),
  direction_id    INTEGER REFERENCES directions(id),
  commission_id   INTEGER REFERENCES commissions(id),
  montant_service     DECIMAL(15,3),
  note_service        TEXT,
  pieces_jointes      TEXT[],  -- array of file URLs
  montant_commission  DECIMAL(15,3),
  montant_bureau      DECIMAL(15,3),
  montant_conseil     DECIMAL(15,3),
  montant_tutelle     DECIMAL(15,3),
  montant_final       DECIMAL(15,3),
  statut          VARCHAR(30) DEFAULT 'en_cours',
  -- 'en_cours'|'soumis'|'commission'|'bureau'|'conseil'|'tutelle'|'approuve'
  updated_at      TIMESTAMP DEFAULT NOW()
);

-- Organisational structure
CREATE TABLE directions (
  id    SERIAL PRIMARY KEY,
  nom   VARCHAR(200),
  commission_id INTEGER REFERENCES commissions(id)
);

CREATE TABLE commissions (
  id    SERIAL PRIMARY KEY,
  nom   VARCHAR(200)
);

CREATE TABLE budget_users (
  id              SERIAL PRIMARY KEY,
  nom             VARCHAR(100),
  prenom          VARCHAR(100),
  email           VARCHAR(200) UNIQUE,
  password_hash   VARCHAR(255),
  role            VARCHAR(30),
  -- 'admin'|'responsable'|'subordonné'|'commission_financiere'
  -- |'bureau_conseil'|'conseil'|'tutelle'
  direction_id    INTEGER REFERENCES directions(id),
  articles_autorises INTEGER[],  -- array of article IDs
  actif           BOOLEAN DEFAULT TRUE
);
```

---

## API Routes — App #2

```
PUBLIC FRONT OFFICE (no auth required)
GET    /api/public/commune             → commune info
GET    /api/public/budget/recettes     → annual revenue data (5 years)
GET    /api/public/budget/depenses     → annual expense data (5 years)
GET    /api/public/budget/mensuel/:annee → monthly breakdown
GET    /api/public/indicateurs         → financial KPIs
GET    /api/public/export/excel        → export to Excel
GET    /api/public/export/csv          → export to CSV

BACK OFFICE (auth required)
POST   /api/auth/login
GET    /api/articles                   → list budget articles
POST   /api/articles                   → create article
PUT    /api/articles/:id
GET    /api/entries                    → budget entries with filters
POST   /api/entries                    → manual entry
POST   /api/entries/import-adab        → import from ADAB flat file
GET    /api/users                      → manage users
POST   /api/users
PUT    /api/users/:id

BUDGET PREPARATION N+1
GET    /api/previsionnel               → get articles for logged-in user's role
PUT    /api/previsionnel/:id           → update montant + note + attachments
POST   /api/previsionnel/:id/submit    → submit to next level
GET    /api/previsionnel/commission    → commission view (all directions)
PUT    /api/previsionnel/:id/commission → commission override
GET    /api/previsionnel/export        → export final budget PDF
```

---

## Frontend Pages — App #2

```
PUBLIC SITE (no login)
/                              → Homepage: commune info + summary widgets
/budget/recettes               → Revenue dashboard (charts + table, 5 years)
/budget/depenses               → Expenses dashboard (charts + table, 5 years)
/budget/indicateurs            → Financial indicators page

BACK OFFICE (login required)
/admin/login
/admin/dashboard               → Overview of prep workflow status
/admin/articles                → Manage budget articles by year
/admin/import-adab             → Upload ADAB flat file → auto-import
/admin/users                   → User management + article assignments
/admin/commune                 → Edit commune profile + logo

BUDGET PREPARATION WORKFLOW
/prep/service                  → Service manager view: fill in forecasts
/prep/commission               → Financial commission view: review all directions
/prep/bureau                   → Bureau du conseil view
/prep/conseil                  → Conseil view + export final PDF
/prep/tutelle                  → Tutelle override interface
```

---

## Key Feature: Financial Indicators (KPIs)

```javascript
// These must be calculated and displayed on the public dashboard:
const indicateurs = [
  { id: 'taux_recouvrement',     label: 'Taux de recouvrement',          formula: 'realise / previsionnel * 100' },
  { id: 'recettes_propres_hab',  label: 'Recettes propres / habitant',   formula: 'recettes_propres / population' },
  { id: 'ratio_invest',          label: "Ratio d'investissement",         formula: 'depenses_invest / depenses_total * 100' },
  { id: 'evolution_recettes',    label: 'Évolution des recettes',        formula: '(recettes_n - recettes_n1) / recettes_n1 * 100' },
  { id: 'excedent_deficit',      label: 'Excédent / Déficit',            formula: 'recettes_total - depenses_total' },
]
// Charts: Bar chart (annual comparison), Line chart (monthly trends), Donut (tax breakdown)
// All data must be exportable: Excel, CSV, PNG (chart screenshot)
```

---

---

# 📲 APP #3 — Field Census (Tablet PWA)
### `app3-terrain/`
> Progressive Web App for field agents. Works offline, syncs to central DB on VM ATI.

---

## Database Schema — App #3

```sql
-- Same locals table as App #1 (shared DB or API sync)
-- Additional census-specific tracking:

CREATE TABLE recensement_sessions (
  id              SERIAL PRIMARY KEY,
  agent_id        INTEGER REFERENCES users(id),
  zone            VARCHAR(100),
  date_debut      TIMESTAMP DEFAULT NOW(),
  date_fin        TIMESTAMP,
  nb_locaux       INTEGER DEFAULT 0,
  statut          VARCHAR(20) DEFAULT 'en_cours'  -- 'en_cours'|'termine'|'valide'
);

CREATE TABLE recensement_locaux (
  id              SERIAL PRIMARY KEY,
  session_id      INTEGER REFERENCES recensement_sessions(id),
  -- All local data (same as locals table)
  nom_commercial  VARCHAR(200),
  nom_gerant      VARCHAR(200),
  prenom_gerant   VARCHAR(200),
  cin_gerant      VARCHAR(20),
  telephone       VARCHAR(20),
  nom_proprietaire VARCHAR(200),
  matricule_fiscal VARCHAR(50),
  adresse         TEXT,
  activite        VARCHAR(200),
  photo_url       VARCHAR(500),
  latitude        DECIMAL(10,8),
  longitude       DECIMAL(11,8),
  -- Tax data collected on terrain
  superficie_tcl  DECIMAL(10,2),
  opvp_longueur   DECIMAL(8,2),
  opvp_largeur    DECIMAL(8,2),
  tp_items        JSONB,  -- [{type, longueur, largeur}]
  -- Calculated immediately
  montant_tcl_estime  DECIMAL(10,3),
  montant_opvp_estime DECIMAL(10,3),
  montant_tp_estime   DECIMAL(10,3),
  -- Sync status
  synced          BOOLEAN DEFAULT FALSE,
  local_id        INTEGER,  -- FK after sync to App #1 locals table
  synced_at       TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);
```

---

## API Routes — App #3

```
POST   /api/terrain/login              → agent login (returns JWT)
GET    /api/terrain/baremes            → download tax rates for offline use
POST   /api/terrain/session/start      → start a new census session
POST   /api/terrain/local              → submit one local (online or offline queue)
POST   /api/terrain/sync               → bulk sync offline records
GET    /api/terrain/session/:id/status → session progress
```

---

## Frontend — App #3 (PWA)

```
/login                         → Simple login (email + password)

/home                          → Agent dashboard:
                                  - Today's count
                                  - Assigned zone
                                  - Offline/online indicator
                                  - "Start new census" button

/census/new                    → Main form (optimized for tablet touch):

  STEP 1 — LOCAL INFO
  ┌─────────────────────────────────────────┐
  │  📷 Take photo (camera API)             │
  │  Nom commercial: [________________]    │
  │  Gérant — Nom: [____] Prénom: [____]   │
  │  CIN: [__________] Tél: [__________]   │
  │  Propriétaire: [________________]      │
  │  Matricule fiscal: [____________]      │
  │  Activité: [dropdown list]             │
  │  Adresse: [________________]           │
  │  📍 Get GPS location (auto)            │
  └─────────────────────────────────────────┘

  STEP 2 — MEASUREMENTS
  ┌─────────────────────────────────────────┐
  │  TCL — Superficie totale: [____] m²    │
  │                                         │
  │  OPVP — Longueur: [__] m Largeur: [__] │
  │                                         │
  │  ENSEIGNES: [+ Ajouter enseigne]        │
  │   Type: [enseigne|vitrine|rideau|...]  │
  │   L: [__] m  x  l: [__] m             │
  │                                         │
  └─────────────────────────────────────────┘

  STEP 3 — INSTANT CALCULATION (auto)
  ┌─────────────────────────────────────────┐
  │  ✅ TCL estimé:    XXX,XXX DT           │
  │  ✅ OPVP estimé:   XXX,XXX DT           │
  │  ✅ TP estimé:     XXX,XXX DT           │
  │  ─────────────────────────────────────  │
  │  TOTAL estimé:     XXX,XXX DT          │
  │                                         │
  │  [💾 SAUVEGARDER & SUIVANT]            │
  └─────────────────────────────────────────┘

/census/list                   → List of today's submissions (with sync status)
/supervisor                    → Supervisor view: all agents progress map + stats
```

---

## Offline Strategy (PWA)

```javascript
// Service Worker must cache:
// 1. All static assets (JS, CSS, images)
// 2. Tax rates (barèmes) downloaded at login
// 3. Submitted forms stored in IndexedDB when offline

// Sync logic:
// - On network restore: auto-sync all pending records
// - Show sync status badge on each record: ⏳ Pending | ✅ Synced | ❌ Error
// - Conflict resolution: server timestamp wins

// manifest.json
{
  "name": "Recensement Municipal",
  "short_name": "Recensement",
  "display": "standalone",
  "orientation": "portrait",
  "theme_color": "#1F4E79",
  "background_color": "#ffffff",
  "start_url": "/",
  "icons": [{ "src": "/icon-192.png", "sizes": "192x192" }]
}
```

---

---

# 🔐 Shared: Authentication & Roles

```javascript
// Each app has its own user table but same JWT structure:
const jwtPayload = {
  userId: 1,
  role: 'agent_saisie',         // see roles per app below
  app: 'taxes',                  // 'taxes' | 'budget' | 'terrain'
  articles: ['1234', '5678'],    // authorized budget articles (app2 only)
  exp: Date.now() + 86400000     // 24h expiry
}

// App #1 roles:
// admin → full access
// agent_saisie → create/edit locals and taxes
// receveur → encaissement + quittances only
// superviseur → read-only + reports

// App #2 roles:
// admin → full access
// responsable → fill in own articles
// subordonne → fill in assigned articles (no notifications)
// commission_financiere → review + override all
// bureau_conseil → receive commission output + modify
// conseil → final budget edit + export
// tutelle → final override + re-export

// App #3 roles:
// agent_terrain → submit locals
// superviseur_terrain → view all agents progress
```

---

# 🚀 Deployment on ATI VM

```nginx
# /etc/nginx/sites-available/microedition

server {
  listen 80;
  server_name commune-haffouz.tn;

  # App 1 - Tax Management
  location /taxes/ {
    proxy_pass http://localhost:3001/;
  }

  # App 2 - Budget (public front)
  location /budget/ {
    proxy_pass http://localhost:3002/;
  }

  # App 3 - Terrain PWA
  location /terrain/ {
    proxy_pass http://localhost:3003/;
  }

  # Shared API
  location /api/ {
    proxy_pass http://localhost:4000/;
  }
}
```

```bash
# PM2 process manager (keep apps alive):
pm2 start app1-taxes/server.js   --name "taxes"
pm2 start app2-budget/server.js  --name "budget"
pm2 start app3-terrain/server.js --name "terrain"
pm2 save
pm2 startup
```

---

# 📁 PDF Generation Requirements

> Use **Puppeteer** or **PDFKit** for server-side PDF generation.

```javascript
// Required PDF documents:
const pdfDocs = [
  {
    id: 'avis',
    name: "Avis d'imposition",
    fields: ['local info', 'tax breakdown', 'total', 'deadline', 'commune stamp area']
  },
  {
    id: 'quittance',
    name: 'Quittance de paiement',
    fields: ['numero_quittance', 'local info', 'montant', 'mode_paiement', 'date', 'agent name']
  },
  {
    id: 'role_suivi',
    name: 'Rôle de suivi',
    fields: ['table: all locals + taxes + statut paiement per year']
  },
  {
    id: 'role_complementaire',
    name: 'Rôle complémentaire',
    fields: ['table: locals with updated/corrected tax amounts']
  },
  {
    id: 'budget_previsionnel',
    name: 'Budget prévisionnel N+1',
    fields: ['full budget table per nomenclature N°52 - format required by tutelle']
  }
]
```

---

# ✅ Checklist Before Delivery

```
APP #1 — TAXES
[ ] All 5 tax modules working (TCL, OPVP, TP, CONM, Location)
[ ] Auto-calculation of taxes from measurements
[ ] Titre de perception auto-generation
[ ] Encaissement interface for receveur
[ ] 4 PDF prints working (avis, quittance, rôle suivi, rôle complémentaire)
[ ] Statistics dashboard with charts
[ ] Excel/CSV export

APP #2 — BUDGET
[ ] Public front office with 5-year data and charts
[ ] All data exportable (Excel, CSV)
[ ] ADAB import moulinette (flat file → DB)
[ ] N+1 workflow: all 6 levels with correct permissions
[ ] Final budget PDF export in tutelle format

APP #3 — TERRAIN PWA
[ ] Installable as PWA on Android tablet
[ ] Works offline (IndexedDB + Service Worker)
[ ] GPS location auto-capture
[ ] Camera photo capture
[ ] Instant tax calculation on form
[ ] Sync queue with status indicators
[ ] Supervisor progress view

DEPLOYMENT
[ ] All 3 apps running on ATI VM
[ ] HTTPS configured
[ ] Nginx reverse proxy configured
[ ] PM2 auto-restart on reboot
[ ] Database backups configured (pg_dump cron)
[ ] Demo ready within 48h of commune invitation
```

---

*Generated by MICROEDITION for Commune de Ouled Haffouz — March 2026*
