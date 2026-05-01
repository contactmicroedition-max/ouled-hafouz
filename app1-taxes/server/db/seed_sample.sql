-- =============================================================
-- SAMPLE DATA — Commune de Ouled Haffouz — App #1 Taxes
-- Run AFTER migrate.js (schema must already exist)
-- psql -d haffouz_taxes -f seed_sample.sql
-- =============================================================

-- ------------------------------------------------------------
-- 1. USERS  (passwords all = "test1234" via bcrypt)
--    Hash pre-computed: $2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe
-- ------------------------------------------------------------
INSERT INTO taxes_users (nom, prenom, email, password_hash, role, actif) VALUES
  ('Trabelsi',  'Mohamed',  'agent1@haffouz.tn',   '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'agent_saisie', TRUE),
  ('Bouzid',    'Amira',    'receveur@haffouz.tn', '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'receveur',     TRUE),
  ('Hamdi',     'Sami',     'super@haffouz.tn',    '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'superviseur',  TRUE),
  ('Ferchichi', 'Nadia',    'agent2@haffouz.tn',   '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'agent_saisie', TRUE),
  ('Chouikha',  'Khaled',   'inactive@haffouz.tn', '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'agent_saisie', FALSE)
ON CONFLICT (email) DO NOTHING;

-- ------------------------------------------------------------
-- 2. BARÈMES  (taux municipaux pour 2024 et 2025)
-- ------------------------------------------------------------
INSERT INTO taxes_baremes (type_taxe, clef, taux, annee) VALUES
  ('TCL',  'default',  0.600, 2024),
  ('TCL',  'default',  0.650, 2025),
  ('OPVP', 'default',  2.000, 2024),
  ('OPVP', 'default',  2.100, 2025),
  ('TP',   'enseigne', 15.00, 2024),
  ('TP',   'enseigne', 16.00, 2025),
  ('TP',   'vitrine',  10.00, 2024),
  ('TP',   'vitrine',  11.00, 2025),
  ('TP',   'rideau',    8.00, 2024),
  ('TP',   'rideau',    9.00, 2025),
  ('TP',   'panneau',  20.00, 2024),
  ('TP',   'panneau',  22.00, 2025)
ON CONFLICT (type_taxe, clef, annee) DO UPDATE SET taux = EXCLUDED.taux;

-- ------------------------------------------------------------
-- 3. ARTICLES BUDGÉTAIRES — seeded by App #2 migrate (shared DB). Skipped here.
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- 4. LOCAUX COMMERCIAUX  (12 établissements variés)
-- ------------------------------------------------------------
INSERT INTO locals (nom_commercial, nom_gerant, prenom_gerant, cin_gerant, telephone,
                    nom_proprietaire, adresse, numero_rue, zone,
                    activite, matricule_fiscal, latitude, longitude, actif)
VALUES
  -- Zone Centre
  ('Épicerie Ennour',     'Ben Ali',    'Tarek',   '09876543', '27 345 678', 'Ben Ali Tarek',     'Rue Habib Bourguiba', '12', 'Centre',       'Commerce alimentaire',  '0123456A',  35.0520, 9.6781, TRUE),
  ('Café Carthage',       'Jlassi',     'Riadh',   '08765432', '52 111 222', 'Jlassi Riadh',      'Rue de la Liberté',   '5',  'Centre',       'Café / restaurant',     '0234567B',  35.0525, 9.6785, TRUE),
  ('Pharmacie du Peuple', 'Karray',     'Sonia',   '07654321', '71 222 333', 'Karray Sonia',      'Avenue Principale',   '20', 'Centre',       'Pharmacie',             '0345678C',  35.0530, 9.6790, TRUE),
  ('Boulangerie Safa',    'Ghedira',    'Ali',     '06543210', '20 333 444', 'Ghedira Ali',       'Rue Ibn Khaldoun',    '3',  'Centre',       'Boulangerie-pâtisserie','0456789D',  35.0515, 9.6775, TRUE),
  -- Zone Marché
  ('Quincaillerie Atlas', 'Mansouri',   'Houcine', '05432109', '55 444 555', 'Mansouri Houcine',  'Place du Marché',     '1',  'Marché',       'Quincaillerie',         '0567890E',  35.0540, 9.6800, TRUE),
  ('Boucherie Slim',      'Ouali',      'Slim',    '04321098', '98 555 666', 'Ouali Slim',        'Place du Marché',     '7',  'Marché',       'Boucherie',             '0678901F',  35.0542, 9.6802, TRUE),
  ('Vêtements Moda',      'Chebbi',     'Leila',   '03210987', '21 666 777', 'Chebbi Leila',      'Rue du Marché',       '15', 'Marché',       'Vêtements / textile',   '0789012G',  35.0545, 9.6805, TRUE),
  -- Zone Industrielle
  ('Atelier Ben Romdhane','Ben Romdhane','Mondher', '02109876', '73 777 888', 'Ben Romdhane Mons.','Zone Industrielle',   '4',  'Industrielle', 'Métallurgie / soudure', '0890123H',  35.0600, 9.6850, TRUE),
  ('Station Lavage Auto', 'Riahi',      'Faouzi',  '01098765', '94 888 999', 'Riahi Faouzi',      'Route de Sidi Bouzid','2',  'Industrielle', 'Lavage automobile',     '0901234I',  35.0605, 9.6860, TRUE),
  -- Zone Périphérique
  ('Supérette El Amal',   'Tlili',      'Mounir',  '09988776', '25 999 000', 'Tlili Mounir',      'Cité El Amal',        '8',  'Périphérique', 'Commerce alimentaire',  '1012345J',  35.0480, 9.6720, TRUE),
  ('Coiffure Moderne',    'Saidi',      'Ines',    '08877665', '44 010 111', 'Saidi Ines',        'Rue des Roses',       '2',  'Périphérique', 'Coiffure',              '1123456K',  35.0485, 9.6725, TRUE),
  -- Inactive
  ('Garage Fermé',        'Haj Salem',  'Noureddine','07766554','33 020 222','Haj Salem Nour.',   'Route Nationale',     '30', 'Industrielle', 'Réparation automobile', '1234567L',  35.0610, 9.6870, FALSE);

-- ------------------------------------------------------------
-- 5. TCL  (taxe sur établissements — superficie × taux)
-- ------------------------------------------------------------
INSERT INTO tcl (local_id, superficie_m2, taux_reference, montant_annuel, annee)
SELECT l.id,
       s.superficie,
       0.600,
       ROUND((s.superficie * 0.600)::numeric, 3),
       2024
FROM locals l
JOIN (VALUES
  ('Épicerie Ennour',      80.00),
  ('Café Carthage',       120.00),
  ('Pharmacie du Peuple',  60.00),
  ('Boulangerie Safa',     50.00),
  ('Quincaillerie Atlas',  90.00),
  ('Boucherie Slim',       45.00),
  ('Vêtements Moda',       70.00),
  ('Atelier Ben Romdhane',200.00),
  ('Station Lavage Auto',  150.00),
  ('Supérette El Amal',    100.00),
  ('Coiffure Moderne',     30.00),
  ('Garage Fermé',         180.00)
) AS s(nom, superficie) ON l.nom_commercial = s.nom
ON CONFLICT (local_id, annee) DO NOTHING;

-- Same locals, 2025
INSERT INTO tcl (local_id, superficie_m2, taux_reference, montant_annuel, annee)
SELECT l.id,
       s.superficie,
       0.650,
       ROUND((s.superficie * 0.650)::numeric, 3),
       2025
FROM locals l
JOIN (VALUES
  ('Épicerie Ennour',      80.00),
  ('Café Carthage',       120.00),
  ('Pharmacie du Peuple',  60.00),
  ('Boulangerie Safa',     50.00),
  ('Quincaillerie Atlas',  90.00),
  ('Boucherie Slim',       45.00),
  ('Vêtements Moda',       70.00),
  ('Atelier Ben Romdhane',200.00),
  ('Station Lavage Auto',  150.00),
  ('Supérette El Amal',    100.00),
  ('Coiffure Moderne',     30.00)
) AS s(nom, superficie) ON l.nom_commercial = s.nom
ON CONFLICT (local_id, annee) DO NOTHING;

-- ------------------------------------------------------------
-- 6. OPVP  (occupation voie publique — terrasses, étalages)
-- ------------------------------------------------------------
INSERT INTO opvp (local_id, longueur_m, largeur_m, taux_reference, montant_annuel, nb_jours, annee)
SELECT l.id, s.lon, s.larg, 2.000, ROUND((s.lon * s.larg * 2.000)::numeric, 3), 365, 2024
FROM locals l
JOIN (VALUES
  ('Café Carthage',        5.00, 2.00),  -- terrasse
  ('Épicerie Ennour',      3.00, 1.50),  -- étalage
  ('Boulangerie Safa',     2.00, 1.00),  -- vitrine étalage
  ('Quincaillerie Atlas',  4.00, 1.50),
  ('Boucherie Slim',       2.50, 1.00)
) AS s(nom, lon, larg) ON l.nom_commercial = s.nom
ON CONFLICT (local_id, annee) DO NOTHING;

INSERT INTO opvp (local_id, longueur_m, largeur_m, taux_reference, montant_annuel, nb_jours, annee)
SELECT l.id, s.lon, s.larg, 2.100, ROUND((s.lon * s.larg * 2.100)::numeric, 3), 365, 2025
FROM locals l
JOIN (VALUES
  ('Café Carthage',        5.00, 2.00),
  ('Épicerie Ennour',      3.00, 1.50),
  ('Quincaillerie Atlas',  4.00, 1.50)
) AS s(nom, lon, larg) ON l.nom_commercial = s.nom
ON CONFLICT (local_id, annee) DO NOTHING;

-- ------------------------------------------------------------
-- 7. TP  (taxe publicitaire — enseignes, vitrines)
-- ------------------------------------------------------------
INSERT INTO tp (local_id, type_enseigne, longueur_m, largeur_m, taux_reference, montant_annuel, annee)
SELECT l.id, s.type, s.lon, s.larg, s.taux, ROUND((s.lon * s.larg * s.taux)::numeric, 3), 2024
FROM locals l
JOIN (VALUES
  ('Épicerie Ennour',      'enseigne', 2.00, 0.50, 15.00),
  ('Café Carthage',        'enseigne', 3.00, 0.80, 15.00),
  ('Café Carthage',        'vitrine',  2.00, 1.20, 10.00),  -- 2 items
  ('Pharmacie du Peuple',  'enseigne', 2.50, 0.60, 15.00),
  ('Pharmacie du Peuple',  'vitrine',  3.00, 1.00, 10.00),
  ('Boulangerie Safa',     'rideau',   1.50, 2.00,  8.00),
  ('Quincaillerie Atlas',  'enseigne', 4.00, 0.80, 15.00),
  ('Quincaillerie Atlas',  'panneau',  2.00, 1.00, 20.00),
  ('Vêtements Moda',       'enseigne', 3.00, 1.00, 15.00),
  ('Vêtements Moda',       'vitrine',  4.00, 1.50, 10.00),
  ('Atelier Ben Romdhane', 'enseigne', 3.00, 0.50, 15.00),
  ('Station Lavage Auto',  'panneau',  4.00, 2.00, 20.00),
  ('Supérette El Amal',    'enseigne', 2.00, 0.60, 15.00),
  ('Coiffure Moderne',     'enseigne', 1.50, 0.40, 15.00)
) AS s(nom, type, lon, larg, taux) ON l.nom_commercial = s.nom;

-- TP 2025
INSERT INTO tp (local_id, type_enseigne, longueur_m, largeur_m, taux_reference, montant_annuel, annee)
SELECT l.id, s.type, s.lon, s.larg, s.taux, ROUND((s.lon * s.larg * s.taux)::numeric, 3), 2025
FROM locals l
JOIN (VALUES
  ('Épicerie Ennour',      'enseigne', 2.00, 0.50, 16.00),
  ('Café Carthage',        'enseigne', 3.00, 0.80, 16.00),
  ('Café Carthage',        'vitrine',  2.00, 1.20, 11.00),
  ('Pharmacie du Peuple',  'enseigne', 2.50, 0.60, 16.00),
  ('Quincaillerie Atlas',  'panneau',  2.00, 1.00, 22.00),
  ('Vêtements Moda',       'enseigne', 3.00, 1.00, 16.00),
  ('Station Lavage Auto',  'panneau',  4.00, 2.00, 22.00)
) AS s(nom, type, lon, larg, taux) ON l.nom_commercial = s.nom;

-- ------------------------------------------------------------
-- 8. CONM  (conventions ordures non ménagères)
-- ------------------------------------------------------------
INSERT INTO conm (local_id, frequence_semaine, montant_mensuel, montant_annuel, date_debut, date_fin, annee)
SELECT l.id, s.freq, s.mensuel, ROUND((s.mensuel * 12)::numeric, 3), '2024-01-01', '2024-12-31', 2024
FROM locals l
JOIN (VALUES
  ('Café Carthage',        3,  25.000),
  ('Boucherie Slim',       5,  40.000),
  ('Quincaillerie Atlas',  2,  20.000),
  ('Atelier Ben Romdhane', 3,  30.000),
  ('Station Lavage Auto',  2,  18.000),
  ('Supérette El Amal',    2,  22.000)
) AS s(nom, freq, mensuel) ON l.nom_commercial = s.nom;

INSERT INTO conm (local_id, frequence_semaine, montant_mensuel, montant_annuel, date_debut, date_fin, annee)
SELECT l.id, s.freq, s.mensuel, ROUND((s.mensuel * 12)::numeric, 3), '2025-01-01', '2025-12-31', 2025
FROM locals l
JOIN (VALUES
  ('Café Carthage',        3,  28.000),
  ('Boucherie Slim',       5,  45.000),
  ('Atelier Ben Romdhane', 3,  33.000)
) AS s(nom, freq, mensuel) ON l.nom_commercial = s.nom;

-- ------------------------------------------------------------
-- 9. LOCATIONS  (locaux municipaux loués)
-- ------------------------------------------------------------
INSERT INTO locations (local_id, loyer_mensuel, loyer_annuel, date_debut, date_fin, annee)
SELECT l.id, s.mensuel, ROUND((s.mensuel * 12)::numeric, 3), s.debut, s.fin, s.annee
FROM locals l
JOIN (VALUES
  ('Épicerie Ennour',    150.000, '2024-01-01'::date, '2024-12-31'::date, 2024),
  ('Coiffure Moderne',    80.000, '2024-01-01'::date, '2024-12-31'::date, 2024),
  ('Épicerie Ennour',    160.000, '2025-01-01'::date, '2025-12-31'::date, 2025),
  ('Coiffure Moderne',    85.000, '2025-01-01'::date, '2025-12-31'::date, 2025)
) AS s(nom, mensuel, debut, fin, annee) ON l.nom_commercial = s.nom;

-- ------------------------------------------------------------
-- 10. TITRES DE PERCEPTION  (auto-generated for 2024)
--     We manually build the expected rows.
-- ------------------------------------------------------------

-- TCL 2024
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, arrieres, montant_total, annee, statut, article_budgetaire, created_by)
SELECT t.local_id, 'TCL', t.montant_annuel, 0, t.montant_annuel, 2024,
  CASE WHEN t.local_id % 4 = 0 THEN 'paye'
       WHEN t.local_id % 4 = 1 THEN 'partiel'
       WHEN t.local_id % 4 = 2 THEN 'emis'
       ELSE 'emis' END,
  '11-111',
  (SELECT id FROM taxes_users WHERE role='admin' LIMIT 1)
FROM tcl t WHERE t.annee = 2024;

-- OPVP 2024
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, arrieres, montant_total, annee, statut, article_budgetaire, created_by)
SELECT o.local_id, 'OPVP', o.montant_annuel, 0, o.montant_annuel, 2024,
  CASE WHEN o.local_id % 3 = 0 THEN 'paye' ELSE 'emis' END,
  '11-112',
  (SELECT id FROM taxes_users WHERE role='admin' LIMIT 1)
FROM opvp o WHERE o.annee = 2024;

-- TP 2024 (sum per local)
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, arrieres, montant_total, annee, statut, article_budgetaire, created_by)
SELECT tp.local_id, 'TP', SUM(tp.montant_annuel), 0, SUM(tp.montant_annuel), 2024,
  'emis', '11-113',
  (SELECT id FROM taxes_users WHERE role='admin' LIMIT 1)
FROM tp WHERE annee = 2024
GROUP BY tp.local_id;

-- CONM 2024
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, arrieres, montant_total, annee, statut, article_budgetaire, created_by)
SELECT c.local_id, 'CONM', c.montant_annuel, 0, c.montant_annuel, 2024,
  CASE WHEN c.local_id % 2 = 0 THEN 'paye' ELSE 'emis' END,
  '11-114',
  (SELECT id FROM taxes_users WHERE role='admin' LIMIT 1)
FROM conm c WHERE c.annee = 2024;

-- LOCATION 2024
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, arrieres, montant_total, annee, statut, article_budgetaire, created_by)
SELECT lo.local_id, 'LOCATION', lo.loyer_annuel, 0, lo.loyer_annuel, 2024,
  'emis', '13-210',
  (SELECT id FROM taxes_users WHERE role='admin' LIMIT 1)
FROM locations lo WHERE lo.annee = 2024;

-- TCL 2025 — add some arrièrés (unpaid 2024 TCL carried over)
INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, arrieres, montant_total, annee, statut, article_budgetaire, created_by)
SELECT t.local_id, 'TCL', t.montant_annuel,
  -- carry old TCL if 2024 titre was not paid
  COALESCE((
    SELECT tp2.montant_total FROM titres_perception tp2
    WHERE tp2.local_id = t.local_id AND tp2.type_taxe = 'TCL' AND tp2.annee = 2024 AND tp2.statut != 'paye'
    LIMIT 1
  ), 0),
  t.montant_annuel + COALESCE((
    SELECT tp2.montant_total FROM titres_perception tp2
    WHERE tp2.local_id = t.local_id AND tp2.type_taxe = 'TCL' AND tp2.annee = 2024 AND tp2.statut != 'paye'
    LIMIT 1
  ), 0),
  2025, 'emis', '11-111',
  (SELECT id FROM taxes_users WHERE role='admin' LIMIT 1)
FROM tcl t WHERE t.annee = 2025;

-- ------------------------------------------------------------
-- 11. QUITTANCES  (payments — various modes)
-- ------------------------------------------------------------

-- Pay the 'paye' and some 'partiel' titres
INSERT INTO quittances (titre_id, numero_quittance, montant_paye, mode_paiement, date_paiement, encaisse_par)
SELECT
  t.id,
  'Q2024-' || LPAD(ROW_NUMBER() OVER ()::text, 5, '0'),
  CASE WHEN t.statut = 'paye' THEN t.montant_total ELSE ROUND(t.montant_total * 0.5, 3) END,
  CASE WHEN t.id % 3 = 0 THEN 'cheque'
       WHEN t.id % 3 = 1 THEN 'espece'
       ELSE 'virement' END,
  NOW() - ((30 - t.id % 30) || ' days')::interval,
  (SELECT id FROM taxes_users WHERE role = 'receveur' LIMIT 1)
FROM titres_perception t
WHERE t.statut IN ('paye', 'partiel') AND t.annee = 2024;

-- One extra payment to make a LOCATION titre fully paid
INSERT INTO quittances (titre_id, numero_quittance, montant_paye, mode_paiement, date_paiement, encaisse_par)
SELECT t.id, 'Q2024-SPEC01', t.montant_total, 'espece', NOW() - INTERVAL '5 days',
  (SELECT id FROM taxes_users WHERE role = 'receveur' LIMIT 1)
FROM titres_perception t
WHERE t.type_taxe = 'LOCATION' AND t.annee = 2024
LIMIT 1;

-- Annulled quittance (to test annulation flow)
INSERT INTO quittances (titre_id, numero_quittance, montant_paye, mode_paiement, date_paiement, encaisse_par, annulee)
SELECT t.id, 'Q2024-ANN01', 50.000, 'espece', NOW() - INTERVAL '60 days',
  (SELECT id FROM taxes_users WHERE role = 'receveur' LIMIT 1),
  TRUE
FROM titres_perception t
WHERE t.type_taxe = 'TCL' AND t.annee = 2024
LIMIT 1;

-- ------------------------------------------------------------
-- 12. Sync statut on titres that now have full payment
-- ------------------------------------------------------------
UPDATE titres_perception t
SET statut = 'paye'
WHERE EXISTS (
  SELECT 1 FROM quittances q
  WHERE q.titre_id = t.id AND q.annulee = FALSE
  GROUP BY q.titre_id
  HAVING COALESCE(SUM(q.montant_paye), 0) >= t.montant_total
)
AND t.statut != 'annule';

UPDATE titres_perception t
SET statut = 'partiel'
WHERE EXISTS (
  SELECT 1 FROM quittances q
  WHERE q.titre_id = t.id AND q.annulee = FALSE
  GROUP BY q.titre_id
  HAVING COALESCE(SUM(q.montant_paye), 0) > 0
    AND COALESCE(SUM(q.montant_paye), 0) < t.montant_total
)
AND t.statut NOT IN ('paye', 'annule');

-- ------------------------------------------------------------
-- VERIFY  (quick sanity-check queries you can run)
-- ------------------------------------------------------------
/*
SELECT COUNT(*) AS nb_users       FROM taxes_users;        -- 6 (1 admin + 5)
SELECT COUNT(*) AS nb_locals      FROM locals;             -- 12
SELECT COUNT(*) AS nb_tcl         FROM tcl;                -- 23
SELECT COUNT(*) AS nb_opvp        FROM opvp;               -- 8
SELECT COUNT(*) AS nb_tp          FROM tp;                 -- 21
SELECT COUNT(*) AS nb_conm        FROM conm;               -- 9
SELECT COUNT(*) AS nb_locations   FROM locations;          -- 4
SELECT COUNT(*) AS nb_titres      FROM titres_perception;  -- ~35
SELECT COUNT(*) AS nb_quittances  FROM quittances;         -- ~15

-- Dashboard stats preview
SELECT
  (SELECT COUNT(*) FROM locals WHERE actif=TRUE)       AS nb_locals,
  COALESCE(SUM(montant_total),0)                       AS total_emis,
  (SELECT COALESCE(SUM(montant_paye),0)
   FROM quittances WHERE annulee=FALSE)                 AS total_encaisse,
  ROUND(
    (SELECT COALESCE(SUM(montant_paye),0) FROM quittances WHERE annulee=FALSE)
    / NULLIF(SUM(montant_total),0) * 100, 2
  )                                                    AS taux_recouvrement
FROM titres_perception WHERE annee = 2024;

-- Titres par statut
SELECT statut, COUNT(*), ROUND(SUM(montant_total)::numeric,3)
FROM titres_perception GROUP BY statut ORDER BY statut;

-- Quittances journalières (aujourd'hui ou date récente)
SELECT numero_quittance, montant_paye, mode_paiement, date_paiement
FROM quittances WHERE annulee = FALSE ORDER BY date_paiement DESC LIMIT 10;
*/
