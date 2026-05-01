-- App #1: Tax & Census Management — Commune de Ouled Haffouz
-- PostgreSQL schema
-- Runs against the shared `hafouz` DB alongside App #2 and App #3.
-- Tables are namespaced `taxes_*` to avoid collisions.

CREATE TABLE IF NOT EXISTS taxes_users (
  id                 SERIAL PRIMARY KEY,
  nom                VARCHAR(100),
  prenom             VARCHAR(100),
  email              VARCHAR(200) UNIQUE NOT NULL,
  password_hash      VARCHAR(255) NOT NULL,
  role               VARCHAR(30) NOT NULL,
  articles_autorises TEXT[],
  actif              BOOLEAN DEFAULT TRUE,
  created_at         TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS locals (
  id               SERIAL PRIMARY KEY,
  nom_commercial   VARCHAR(200),
  nom_gerant       VARCHAR(200),
  prenom_gerant    VARCHAR(200),
  cin_gerant       VARCHAR(20),
  telephone        VARCHAR(20),
  nom_proprietaire VARCHAR(200),
  adresse          TEXT,
  numero_rue       VARCHAR(50),
  zone             VARCHAR(100),
  activite         VARCHAR(200),
  photo_url        VARCHAR(500),
  latitude         DECIMAL(10,8),
  longitude        DECIMAL(11,8),
  matricule_fiscal VARCHAR(50),
  date_creation    TIMESTAMP DEFAULT NOW(),
  actif            BOOLEAN DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS idx_locals_zone ON locals(zone);
CREATE INDEX IF NOT EXISTS idx_locals_activite ON locals(activite);
CREATE INDEX IF NOT EXISTS idx_locals_actif ON locals(actif);

CREATE TABLE IF NOT EXISTS tcl (
  id             SERIAL PRIMARY KEY,
  local_id       INTEGER REFERENCES locals(id) ON DELETE CASCADE,
  superficie_m2  DECIMAL(10,2),
  taux_reference DECIMAL(10,3),
  montant_annuel DECIMAL(10,3),
  annee          INTEGER NOT NULL,
  date_maj       TIMESTAMP DEFAULT NOW(),
  UNIQUE(local_id, annee)
);

CREATE TABLE IF NOT EXISTS opvp (
  id             SERIAL PRIMARY KEY,
  local_id       INTEGER REFERENCES locals(id) ON DELETE CASCADE,
  longueur_m     DECIMAL(8,2),
  largeur_m      DECIMAL(8,2),
  superficie_m2  DECIMAL(10,2) GENERATED ALWAYS AS (longueur_m * largeur_m) STORED,
  taux_reference DECIMAL(10,3),
  montant_annuel DECIMAL(10,3),
  nb_jours       INTEGER DEFAULT 365,
  annee          INTEGER NOT NULL,
  date_maj       TIMESTAMP DEFAULT NOW(),
  UNIQUE(local_id, annee)
);

CREATE TABLE IF NOT EXISTS tp (
  id             SERIAL PRIMARY KEY,
  local_id       INTEGER REFERENCES locals(id) ON DELETE CASCADE,
  type_enseigne  VARCHAR(50),
  longueur_m     DECIMAL(8,2),
  largeur_m      DECIMAL(8,2),
  superficie_m2  DECIMAL(10,2) GENERATED ALWAYS AS (longueur_m * largeur_m) STORED,
  taux_reference DECIMAL(10,3),
  montant_annuel DECIMAL(10,3),
  annee          INTEGER NOT NULL,
  date_maj       TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS conm (
  id                SERIAL PRIMARY KEY,
  local_id          INTEGER REFERENCES locals(id) ON DELETE CASCADE,
  frequence_semaine INTEGER,
  montant_mensuel   DECIMAL(10,3),
  montant_annuel    DECIMAL(10,3),
  date_debut        DATE,
  date_fin          DATE,
  annee             INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS locations (
  id            SERIAL PRIMARY KEY,
  local_id      INTEGER REFERENCES locals(id) ON DELETE CASCADE,
  loyer_mensuel DECIMAL(10,3),
  loyer_annuel  DECIMAL(10,3),
  date_debut    DATE,
  date_fin      DATE,
  annee         INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS titres_perception (
  id                 SERIAL PRIMARY KEY,
  local_id           INTEGER REFERENCES locals(id) ON DELETE CASCADE,
  type_taxe          VARCHAR(20) NOT NULL,
  reference_taxe_id  INTEGER,
  article_budgetaire VARCHAR(50),
  montant_annuel     DECIMAL(10,3),
  arrieres           DECIMAL(10,3) DEFAULT 0,
  montant_total      DECIMAL(10,3),
  annee              INTEGER NOT NULL,
  statut             VARCHAR(20) DEFAULT 'emis',
  date_emission      TIMESTAMP DEFAULT NOW(),
  created_by         INTEGER REFERENCES taxes_users(id)
);
CREATE INDEX IF NOT EXISTS idx_titres_statut ON titres_perception(statut);
CREATE INDEX IF NOT EXISTS idx_titres_annee ON titres_perception(annee);

CREATE TABLE IF NOT EXISTS quittances (
  id               SERIAL PRIMARY KEY,
  titre_id         INTEGER REFERENCES titres_perception(id) ON DELETE CASCADE,
  numero_quittance VARCHAR(50) UNIQUE NOT NULL,
  montant_paye     DECIMAL(10,3) NOT NULL,
  mode_paiement    VARCHAR(20),
  reference_cheque VARCHAR(100),
  date_paiement    TIMESTAMP DEFAULT NOW(),
  encaisse_par     INTEGER REFERENCES taxes_users(id),
  annulee          BOOLEAN DEFAULT FALSE
);

-- Municipal tax rate table (barème)
CREATE TABLE IF NOT EXISTS taxes_baremes (
  id        SERIAL PRIMARY KEY,
  type_taxe VARCHAR(20) NOT NULL,
  clef      VARCHAR(100) NOT NULL,
  taux      DECIMAL(10,3) NOT NULL,
  annee     INTEGER NOT NULL,
  UNIQUE(type_taxe, clef, annee)
);

-- NOTE: articles_budgetaires is owned by App #2 (budget) in the shared DB.
-- App #1 reads from it read-only via GET /admin/articles.
