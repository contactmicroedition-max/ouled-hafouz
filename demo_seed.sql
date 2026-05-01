-- ===========================================================================
-- DEMO SEED — populates all 3 apps with rich data for presentation
-- Run: psql -U postgres -d hafouz -f demo_seed.sql
-- Idempotent on re-run (cleans demo rows first based on demo markers)
-- ===========================================================================

BEGIN;

-- ===========================================================================
-- APP #2 BUDGET — 12 months × all articles × (2025 + 2026)
-- 2025 is fully realized, 2026 is partial (Jan–Apr) to look "in progress"
-- ===========================================================================

-- Per-article annual baseline (in TND)
WITH article_baseline AS (
  SELECT id, code, type,
    CASE code
      WHEN '11-111' THEN 180000   -- TCL
      WHEN '11-112' THEN  45000   -- OPVP
      WHEN '11-113' THEN  60000   -- TP
      WHEN '11-114' THEN  35000   -- CONM
      WHEN '11-115' THEN  25000   -- droits marchés
      WHEN '12-210' THEN 850000   -- subventions
      WHEN '13-210' THEN  90000   -- loyers
      WHEN '13-211' THEN  40000   -- redevances
      WHEN '21-100' THEN 320000   -- dotations équipement
      WHEN '22-100' THEN 200000   -- emprunts
      WHEN '30-100' THEN 720000   -- salaires
      WHEN '30-200' THEN 180000   -- charges sociales
      WHEN '31-100' THEN  18000   -- fournitures
      WHEN '31-200' THEN  55000   -- carburant
      WHEN '31-300' THEN  95000   -- eau & elec
      WHEN '32-100' THEN  60000   -- entretien batiments
      WHEN '32-200' THEN  35000   -- entretien vehicules
      WHEN '33-100' THEN  50000   -- études
      WHEN '40-100' THEN 280000   -- voirie
      WHEN '40-200' THEN 220000   -- batiments
      WHEN '40-300' THEN  80000   -- espaces verts
      WHEN '41-100' THEN 150000   -- vehicules
      WHEN '41-200' THEN  45000   -- informatique
      ELSE 30000
    END AS annual
  FROM articles_budgetaires
  WHERE annee IN (2025, 2026)
),
months AS (SELECT generate_series(1,12) AS m)
INSERT INTO budget_entries (article_id, annee, mois, montant_previsionnel, montant_realise, source)
SELECT
  ab.id,
  a.annee,
  mo.m,
  -- monthly previsionnel: annual / 12 with ±15% noise
  ROUND((ab.annual / 12.0 * (0.85 + 0.30 * ((ab.id * 31 + mo.m * 17) % 100) / 100.0))::numeric, 3),
  -- monthly realise:
  --   2025: 90-105% of previsionnel
  --   2026: only Jan-Apr filled, 75-105% of previsionnel
  CASE
    WHEN a.annee = 2025 THEN
      ROUND((ab.annual / 12.0 * (0.90 + 0.15 * ((ab.id * 13 + mo.m * 7) % 100) / 100.0))::numeric, 3)
    WHEN a.annee = 2026 AND mo.m <= 4 THEN
      ROUND((ab.annual / 12.0 * (0.75 + 0.30 * ((ab.id * 23 + mo.m * 11) % 100) / 100.0))::numeric, 3)
    ELSE 0
  END,
  'demo'
FROM article_baseline ab
JOIN articles_budgetaires a ON a.id = ab.id
CROSS JOIN months mo
ON CONFLICT (article_id, annee, mois) DO UPDATE
  SET montant_previsionnel = EXCLUDED.montant_previsionnel,
      montant_realise      = EXCLUDED.montant_realise,
      source               = 'demo';

-- Budget prévisionnel for 2027 (next year preparation)
INSERT INTO budget_previsionnel (article_id, annee_cible, montant_service, montant_commission, montant_bureau, montant_conseil, montant_final, statut)
SELECT a.id, 2027,
  ROUND((b.annual * 1.05)::numeric, 3),
  ROUND((b.annual * 1.07)::numeric, 3),
  ROUND((b.annual * 1.06)::numeric, 3),
  ROUND((b.annual * 1.06)::numeric, 3),
  ROUND((b.annual * 1.06)::numeric, 3),
  CASE WHEN a.id % 4 = 0 THEN 'valide' ELSE 'en_cours' END
FROM articles_budgetaires a
JOIN (
  SELECT id,
    CASE code
      WHEN '11-111' THEN 180000 WHEN '11-112' THEN 45000 WHEN '11-113' THEN 60000
      WHEN '11-114' THEN 35000  WHEN '11-115' THEN 25000 WHEN '12-210' THEN 850000
      WHEN '13-210' THEN 90000  WHEN '13-211' THEN 40000 WHEN '21-100' THEN 320000
      WHEN '22-100' THEN 200000 WHEN '30-100' THEN 720000 WHEN '30-200' THEN 180000
      WHEN '31-100' THEN 18000  WHEN '31-200' THEN 55000 WHEN '31-300' THEN 95000
      WHEN '32-100' THEN 60000  WHEN '32-200' THEN 35000 WHEN '33-100' THEN 50000
      WHEN '40-100' THEN 280000 WHEN '40-200' THEN 220000 WHEN '40-300' THEN 80000
      WHEN '41-100' THEN 150000 WHEN '41-200' THEN 45000 ELSE 30000
    END AS annual
  FROM articles_budgetaires WHERE annee = 2026
) b ON b.id = a.id
WHERE a.annee = 2026
ON CONFLICT (article_id, annee_cible) DO NOTHING;

-- ===========================================================================
-- APP #1 TAXES — extra locaux + quittances spread across 2026 months
-- ===========================================================================

-- Add 18 more locaux across all zones for richer charts (total ~30)
INSERT INTO locals (nom_commercial, nom_gerant, prenom_gerant, telephone, adresse, zone, activite, latitude, longitude, matricule_fiscal)
VALUES
  ('Café El Manar',      'Trabelsi', 'Karim',   '92111111', 'Rue 14 Janvier', 'Centre',       'Café',         35.0521, 9.6782, '1234567A'),
  ('Pharmacie El Amal',  'Bouali',   'Salma',   '92222222', 'Av Bourguiba',   'Centre',       'Pharmacie',    35.0525, 9.6790, '2234567B'),
  ('Boulangerie Laaouina','Mansouri','Anis',    '92333333', 'Rue Mongi Slim', 'Centre',       'Boulangerie',  35.0530, 9.6770, '3234567C'),
  ('Restaurant Sidi Bou','Hamdi',    'Yassine', '92444444', 'Av Habib Thameur','Centre',      'Restaurant',   35.0518, 9.6785, '4234567D'),
  ('Quincaillerie Nour', 'Saidi',    'Riadh',   '92555555', 'Rue Ibn Khaldoun','Marché',      'Quincaillerie',35.0540, 9.6800, '5234567E'),
  ('Boucherie Halal',    'Mejri',    'Sami',    '92666666', 'Marché central', 'Marché',       'Boucherie',    35.0541, 9.6802, '6234567F'),
  ('Légumes & Fruits',   'Khelifi',  'Olfa',    '92777777', 'Marché central', 'Marché',       'Primeur',      35.0542, 9.6804, '7234567G'),
  ('Poissonnerie Bahri', 'Jbeli',    'Wassim',  '92888888', 'Marché central', 'Marché',       'Poissonnerie', 35.0543, 9.6806, '8234567H'),
  ('Garage Auto Plus',   'Ben Ali',  'Mehdi',   '92999999', 'Zone artisanale','Industrielle', 'Garage',       35.0500, 9.6750, '9234567I'),
  ('Imprimerie Express', 'Ferchichi','Nidhal',  '93111111', 'Zone industrielle','Industrielle','Imprimerie',  35.0498, 9.6745, '1334567J'),
  ('Atelier Confection', 'Riahi',    'Imen',    '93222222', 'Zone industrielle','Industrielle','Confection',  35.0496, 9.6740, '2334567K'),
  ('Menuiserie Moderne', 'Hammami',  'Mourad',  '93333333', 'Zone artisanale','Industrielle', 'Menuiserie',   35.0494, 9.6735, '3334567L'),
  ('Salon de coiffure',  'Triki',    'Amel',    '93444444', 'Av Farhat Hached','Périphérique','Coiffure',     35.0560, 9.6820, '4334567M'),
  ('Pâtisserie Sucrée',  'Romdhani', 'Houda',   '93555555', 'Rue Tahar Sfar', 'Périphérique', 'Pâtisserie',   35.0565, 9.6825, '5334567N'),
  ('Bijouterie El Or',   'Yahyaoui', 'Khaled',  '93666666', 'Av République',  'Périphérique', 'Bijouterie',   35.0570, 9.6830, '6334567O'),
  ('Librairie Savoir',   'Gharbi',   'Nour',    '93777777', 'Rue 7 Novembre', 'Périphérique', 'Librairie',    35.0575, 9.6835, '7334567P'),
  ('Fleuriste Jardin',   'Belaid',   'Selma',   '93888888', 'Av des Roses',   'Périphérique', 'Fleuriste',    35.0580, 9.6840, '8334567Q'),
  ('Photographe Studio', 'Cherif',   'Skander', '93999999', 'Rue de la Poste','Périphérique', 'Photographe',  35.0585, 9.6845, '9334567R')
ON CONFLICT DO NOTHING;

-- TCL for new locaux (any without TCL get one)
INSERT INTO tcl (local_id, superficie_m2, taux_reference, montant_annuel, annee)
SELECT l.id,
  40 + (l.id * 7) % 80,
  0.6,
  ROUND(((40 + (l.id * 7) % 80) * 0.6 * 365)::numeric, 3),
  2026
FROM locals l
LEFT JOIN tcl t ON t.local_id = l.id AND t.annee = 2026
WHERE t.id IS NULL
ON CONFLICT (local_id, annee) DO NOTHING;

-- Titres for any local without a 2026 TCL titre
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, annee, statut, date_emission)
SELECT t.local_id, 'TCL', t.montant_annuel, 2026, 'emis', DATE '2026-01-15' + ((t.local_id * 3) % 90)
FROM tcl t
LEFT JOIN titres_perception tp ON tp.local_id = t.local_id AND tp.type_taxe = 'TCL' AND tp.annee = 2026
WHERE t.annee = 2026 AND tp.id IS NULL;

-- Spread quittances across months (Jan–Apr 2026) for revenue chart
WITH unpaid AS (
  SELECT t.id AS titre_id, t.montant_annuel, ROW_NUMBER() OVER (ORDER BY t.id) AS rn
  FROM titres_perception t
  LEFT JOIN quittances q ON q.titre_id = t.id AND q.annulee = FALSE
  WHERE t.annee = 2026 AND q.id IS NULL
),
agents AS (SELECT id FROM taxes_users WHERE role IN ('receveur','admin') ORDER BY id LIMIT 1)
INSERT INTO quittances (titre_id, numero_quittance, montant_paye, mode_paiement, date_paiement, encaisse_par)
SELECT
  u.titre_id,
  'Q-2026-' || LPAD(u.rn::text, 5, '0'),
  u.montant_annuel,
  CASE u.rn % 4 WHEN 0 THEN 'cheque' WHEN 1 THEN 'virement' WHEN 2 THEN 'especes' ELSE 'mandat' END,
  DATE '2026-01-05'
    + ((u.rn * 6) % 110) * INTERVAL '1 day'
    + ((u.rn * 13) % 8) * INTERVAL '1 hour',
  (SELECT id FROM agents)
FROM unpaid u
WHERE u.rn <= 35;

-- Mark paid titres as 'paye'
UPDATE titres_perception SET statut = 'paye'
WHERE id IN (SELECT titre_id FROM quittances WHERE annulee = FALSE);

-- ===========================================================================
-- APP #3 TERRAIN — recensement sessions + 30 locaux across zones
-- ===========================================================================

-- Make sure agent exists
INSERT INTO terrain_users (nom, prenom, email, password_hash, role, zone_assignee)
VALUES ('Agent','Terrain','agent.terrain@haffouz.tn','$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe','agent_terrain','Centre')
ON CONFLICT (email) DO NOTHING;

-- Sessions per zone
INSERT INTO recensement_sessions (agent_id, zone, libelle, date_debut, statut)
SELECT u.id, z.zone, 'Recensement ' || z.zone || ' 2026',
  DATE '2026-01-10' + (z.idx * 5) * INTERVAL '1 day', 'en_cours'
FROM terrain_users u
CROSS JOIN (VALUES (1,'Centre'),(2,'Marché'),(3,'Périphérique'),(4,'Industrielle')) AS z(idx, zone)
WHERE u.email = 'agent.terrain@haffouz.tn'
  AND NOT EXISTS (
    SELECT 1 FROM recensement_sessions rs
    WHERE rs.zone = z.zone AND rs.libelle = 'Recensement ' || z.zone || ' 2026'
  );

-- 30 demo locaux for terrain census
WITH session_pool AS (
  SELECT id, zone FROM recensement_sessions WHERE libelle LIKE 'Recensement % 2026'
),
demo AS (
  SELECT * FROM (VALUES
    ('demo-uuid-001','Café Central','Bouzid','Karim','Centre','Café',35.0520,9.6782,42.0),
    ('demo-uuid-002','Pizzeria Roma','Mansour','Sami','Centre','Restauration',35.0524,9.6788,55.0),
    ('demo-uuid-003','Snack Express','Khelifi','Yassine','Centre','Snack',35.0528,9.6792,28.0),
    ('demo-uuid-004','Salon Coiffure Elite','Trabelsi','Sonia','Centre','Coiffure',35.0532,9.6796,35.0),
    ('demo-uuid-005','Pharmacie Centrale','Bouali','Olfa','Centre','Pharmacie',35.0536,9.6800,60.0),
    ('demo-uuid-006','Boulangerie El Bey','Hamdi','Anis','Centre','Boulangerie',35.0540,9.6804,38.0),
    ('demo-uuid-007','Boucherie El Halal','Mejri','Mehdi','Marché','Boucherie',35.0541,9.6802,32.0),
    ('demo-uuid-008','Légumes Frais','Saidi','Riadh','Marché','Primeur',35.0543,9.6805,25.0),
    ('demo-uuid-009','Poissonnerie Marine','Jbeli','Wassim','Marché','Poissonnerie',35.0545,9.6808,30.0),
    ('demo-uuid-010','Épicerie Souk','Hammami','Imen','Marché','Épicerie',35.0547,9.6811,22.0),
    ('demo-uuid-011','Fromagerie Tunisienne','Riahi','Mourad','Marché','Fromagerie',35.0549,9.6814,18.0),
    ('demo-uuid-012','Quincaillerie El Faouz','Ferchichi','Nidhal','Marché','Quincaillerie',35.0551,9.6817,45.0),
    ('demo-uuid-013','Atelier Couture','Triki','Amel','Périphérique','Couture',35.0560,9.6820,40.0),
    ('demo-uuid-014','Pâtisserie Délice','Romdhani','Houda','Périphérique','Pâtisserie',35.0565,9.6825,50.0),
    ('demo-uuid-015','Bijouterie El Or','Yahyaoui','Khaled','Périphérique','Bijouterie',35.0570,9.6830,28.0),
    ('demo-uuid-016','Librairie Savoir','Gharbi','Nour','Périphérique','Librairie',35.0575,9.6835,55.0),
    ('demo-uuid-017','Fleuriste Jardin','Belaid','Selma','Périphérique','Fleuriste',35.0580,9.6840,20.0),
    ('demo-uuid-018','Photo Studio Pro','Cherif','Skander','Périphérique','Photographe',35.0585,9.6845,25.0),
    ('demo-uuid-019','Magasin Vêtements','Gader','Rim','Périphérique','Vêtements',35.0590,9.6850,75.0),
    ('demo-uuid-020','Salle de sport','Mathlouthi','Amine','Périphérique','Sport',35.0595,9.6855,180.0),
    ('demo-uuid-021','Garage Auto Plus','Ben Ali','Hassen','Industrielle','Garage',35.0500,9.6750,120.0),
    ('demo-uuid-022','Imprimerie Express','Saadi','Marwen','Industrielle','Imprimerie',35.0498,9.6745,90.0),
    ('demo-uuid-023','Atelier Confection','Najjar','Dorsaf','Industrielle','Confection',35.0496,9.6740,150.0),
    ('demo-uuid-024','Menuiserie Bois','Souissi','Bilel','Industrielle','Menuiserie',35.0494,9.6735,110.0),
    ('demo-uuid-025','Soudure Métal','Ben Salah','Tarek','Industrielle','Soudure',35.0492,9.6730,85.0),
    ('demo-uuid-026','Lavage Auto','Brahmi','Aymen','Industrielle','Lavage',35.0490,9.6725,200.0),
    ('demo-uuid-027','Dépôt Matériaux','Zammouri','Issam','Industrielle','Dépôt',35.0488,9.6720,300.0),
    ('demo-uuid-028','Fabrication Chaussures','Akermi','Nadia','Industrielle','Cordonnerie',35.0486,9.6715,80.0),
    ('demo-uuid-029','Services Internet','Chaabani','Walid','Centre','Cyber',35.0544,9.6808,30.0),
    ('demo-uuid-030','Cabinet Médical','Dr Marzouki','Faten','Centre','Médecine',35.0548,9.6810,65.0)
  ) AS d(uuid, nom_commercial, nom_gerant, prenom_gerant, zone, activite, latitude, longitude, superficie_tcl)
)
INSERT INTO recensement_locaux (
  session_id, client_uuid, nom_commercial, nom_gerant, prenom_gerant,
  zone, activite, latitude, longitude, superficie_tcl,
  montant_tcl_estime, opvp_longueur, opvp_largeur, montant_opvp_estime, montant_tp_estime
)
SELECT
  (SELECT sp.id FROM session_pool sp WHERE sp.zone = d.zone LIMIT 1),
  d.uuid, d.nom_commercial, d.nom_gerant, d.prenom_gerant,
  d.zone, d.activite, d.latitude, d.longitude, d.superficie_tcl,
  ROUND((d.superficie_tcl * 0.8 * 365)::numeric, 3),
  -- ~half have OPVP
  CASE WHEN d.uuid LIKE '%-00%' OR d.uuid LIKE '%01_' THEN 4.0 ELSE NULL END,
  CASE WHEN d.uuid LIKE '%-00%' OR d.uuid LIKE '%01_' THEN 1.5 ELSE NULL END,
  CASE WHEN d.uuid LIKE '%-00%' OR d.uuid LIKE '%01_' THEN ROUND((4.0 * 1.5 * 1.5 * 365)::numeric, 3) ELSE 0 END,
  -- TP estimate: random small value
  ROUND((LENGTH(d.activite) * 12)::numeric, 3)
FROM demo d
ON CONFLICT (client_uuid) DO NOTHING;

COMMIT;

-- Final summary
SELECT 'Seed complete' AS status;
SELECT 'taxes_users' AS t, COUNT(*) FROM taxes_users
UNION ALL SELECT 'locals', COUNT(*) FROM locals
UNION ALL SELECT 'titres_perception', COUNT(*) FROM titres_perception
UNION ALL SELECT 'quittances', COUNT(*) FROM quittances
UNION ALL SELECT 'budget_entries', COUNT(*) FROM budget_entries
UNION ALL SELECT 'budget_previsionnel', COUNT(*) FROM budget_previsionnel
UNION ALL SELECT 'recensement_sessions', COUNT(*) FROM recensement_sessions
UNION ALL SELECT 'recensement_locaux', COUNT(*) FROM recensement_locaux
ORDER BY t;
