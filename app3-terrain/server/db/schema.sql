-- =============================================================
-- APP #3 — Field Census PWA — DB schema
-- DB name: hafouz_terrain
-- =============================================================

CREATE TABLE IF NOT EXISTS terrain_users (
  id              SERIAL PRIMARY KEY,
  nom             VARCHAR(100),
  prenom          VARCHAR(100),
  email           VARCHAR(200) UNIQUE,
  password_hash   VARCHAR(255),
  role            VARCHAR(30) DEFAULT 'agent_terrain',
  -- 'agent_terrain' | 'superviseur_terrain' | 'admin'
  zone_assignee   VARCHAR(100),
  actif           BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMP DEFAULT NOW()
);

-- Local copy of municipal barèmes (rate table) — pushed to clients for offline calc
CREATE TABLE IF NOT EXISTS terrain_baremes (
  id              SERIAL PRIMARY KEY,
  type_taxe       VARCHAR(20),   -- 'TCL' | 'OPVP' | 'TP'
  clef            VARCHAR(50),   -- 'default' | 'enseigne' | 'vitrine' | 'rideau' | 'panneau'
  taux            DECIMAL(10,3),
  annee           INTEGER,
  updated_at      TIMESTAMP DEFAULT NOW(),
  UNIQUE (type_taxe, clef, annee)
);

CREATE TABLE IF NOT EXISTS recensement_sessions (
  id              SERIAL PRIMARY KEY,
  agent_id        INTEGER REFERENCES terrain_users(id),
  zone            VARCHAR(100),
  libelle         VARCHAR(200),
  date_debut      TIMESTAMP DEFAULT NOW(),
  date_fin        TIMESTAMP,
  statut          VARCHAR(20) DEFAULT 'en_cours'
  -- 'en_cours' | 'termine' | 'valide'
);

CREATE TABLE IF NOT EXISTS recensement_locaux (
  id              SERIAL PRIMARY KEY,
  session_id      INTEGER REFERENCES recensement_sessions(id) ON DELETE CASCADE,
  client_uuid     VARCHAR(50) UNIQUE,  -- client-side UUID for idempotent sync
  nom_commercial  VARCHAR(200),
  nom_gerant      VARCHAR(200),
  prenom_gerant   VARCHAR(200),
  cin_gerant      VARCHAR(20),
  telephone       VARCHAR(20),
  nom_proprietaire VARCHAR(200),
  matricule_fiscal VARCHAR(50),
  adresse         TEXT,
  zone            VARCHAR(100),
  activite        VARCHAR(200),
  photo_url       VARCHAR(500),
  latitude        DECIMAL(10,8),
  longitude       DECIMAL(11,8),
  -- Tax measurements collected on terrain
  superficie_tcl  DECIMAL(10,2),
  opvp_longueur   DECIMAL(8,2),
  opvp_largeur    DECIMAL(8,2),
  tp_items        JSONB DEFAULT '[]'::jsonb,  -- [{type, longueur, largeur}]
  -- Calculated estimates
  montant_tcl_estime  DECIMAL(10,3) DEFAULT 0,
  montant_opvp_estime DECIMAL(10,3) DEFAULT 0,
  montant_tp_estime   DECIMAL(10,3) DEFAULT 0,
  montant_total_estime DECIMAL(10,3) GENERATED ALWAYS AS
    (COALESCE(montant_tcl_estime,0) + COALESCE(montant_opvp_estime,0) + COALESCE(montant_tp_estime,0)) STORED,
  -- Sync → App #1
  synced_to_taxes BOOLEAN DEFAULT FALSE,
  taxes_local_id  INTEGER,
  synced_at       TIMESTAMP,
  created_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recensement_locaux_session ON recensement_locaux(session_id);
CREATE INDEX IF NOT EXISTS idx_recensement_locaux_zone    ON recensement_locaux(zone);
CREATE INDEX IF NOT EXISTS idx_recensement_sessions_agent ON recensement_sessions(agent_id);
