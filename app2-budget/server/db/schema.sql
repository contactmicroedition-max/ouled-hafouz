-- App #2: Budget Tracking & Preparation — Commune de Ouled Haffouz

CREATE TABLE IF NOT EXISTS commune_info (
  id          SERIAL PRIMARY KEY,
  nom         VARCHAR(200) DEFAULT 'Commune de Ouled Haffouz',
  gouvernorat VARCHAR(100) DEFAULT 'Sidi Bouzid',
  logo_url    VARCHAR(500),
  population  INTEGER      DEFAULT 12000,
  coordonnees TEXT         DEFAULT '35.0520, 9.6781',
  email       VARCHAR(200) DEFAULT 'contact@haffouz.tn',
  telephone   VARCHAR(50)  DEFAULT '+216 76 000 000'
);

CREATE TABLE IF NOT EXISTS commissions (
  id  SERIAL PRIMARY KEY,
  nom VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS directions (
  id            SERIAL PRIMARY KEY,
  nom           VARCHAR(200) NOT NULL,
  commission_id INTEGER REFERENCES commissions(id)
);

CREATE TABLE IF NOT EXISTS budget_users (
  id                 SERIAL PRIMARY KEY,
  nom                VARCHAR(100) NOT NULL,
  prenom             VARCHAR(100),
  email              VARCHAR(200) UNIQUE NOT NULL,
  password_hash      VARCHAR(255) NOT NULL,
  role               VARCHAR(30)  NOT NULL,
  direction_id       INTEGER REFERENCES directions(id),
  articles_autorises INTEGER[],
  actif              BOOLEAN DEFAULT TRUE,
  created_at         TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS articles_budgetaires (
  id       SERIAL PRIMARY KEY,
  code     VARCHAR(20)  NOT NULL,
  libelle  TEXT         NOT NULL,
  type     VARCHAR(10)  NOT NULL CHECK (type IN ('recette','depense')),
  annee    INTEGER      NOT NULL,
  section  VARCHAR(100),
  chapitre VARCHAR(100),
  article  VARCHAR(100),
  UNIQUE(code, annee)
);
CREATE INDEX IF NOT EXISTS idx_articles_type  ON articles_budgetaires(type);
CREATE INDEX IF NOT EXISTS idx_articles_annee ON articles_budgetaires(annee);

CREATE TABLE IF NOT EXISTS budget_entries (
  id                   SERIAL PRIMARY KEY,
  article_id           INTEGER REFERENCES articles_budgetaires(id) ON DELETE CASCADE,
  annee                INTEGER NOT NULL,
  mois                 INTEGER CHECK (mois BETWEEN 1 AND 12),
  montant_previsionnel DECIMAL(15,3) DEFAULT 0,
  montant_realise      DECIMAL(15,3) DEFAULT 0,
  source               VARCHAR(20)   DEFAULT 'manuel',
  updated_at           TIMESTAMP     DEFAULT NOW(),
  updated_by           INTEGER REFERENCES budget_users(id),
  UNIQUE(article_id, annee, mois)
);

CREATE TABLE IF NOT EXISTS budget_previsionnel (
  id                  SERIAL PRIMARY KEY,
  article_id          INTEGER REFERENCES articles_budgetaires(id) ON DELETE CASCADE,
  annee_cible         INTEGER NOT NULL,
  responsable_id      INTEGER REFERENCES budget_users(id),
  direction_id        INTEGER REFERENCES directions(id),
  commission_id       INTEGER REFERENCES commissions(id),
  montant_service     DECIMAL(15,3),
  note_service        TEXT,
  pieces_jointes      TEXT[],
  montant_commission  DECIMAL(15,3),
  montant_bureau      DECIMAL(15,3),
  montant_conseil     DECIMAL(15,3),
  montant_tutelle     DECIMAL(15,3),
  montant_final       DECIMAL(15,3),
  statut              VARCHAR(30) DEFAULT 'en_cours',
  updated_at          TIMESTAMP DEFAULT NOW(),
  UNIQUE(article_id, annee_cible)
);
CREATE INDEX IF NOT EXISTS idx_prev_statut ON budget_previsionnel(statut);
CREATE INDEX IF NOT EXISTS idx_prev_annee  ON budget_previsionnel(annee_cible);
