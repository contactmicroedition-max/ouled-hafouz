-- =============================================================
-- SAMPLE DATA — App #2 Budget — Commune de Ouled Haffouz
-- Run AFTER: npm run migrate
-- psql -d hafouz_budget -f seed_sample.sql
-- =============================================================

-- Extra users (password = test1234 for all)
INSERT INTO budget_users (nom, prenom, email, password_hash, role, direction_id, actif) VALUES
  ('Sfar',      'Hind',    'responsable1@haffouz.tn',  '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'responsable',           1, TRUE),
  ('Baccouche', 'Tarek',   'responsable2@haffouz.tn',  '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'responsable',           3, TRUE),
  ('Mejri',     'Samira',  'commission@haffouz.tn',    '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'commission_financiere', NULL, TRUE),
  ('Gharbi',    'Walid',   'bureau@haffouz.tn',        '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'bureau_conseil',        NULL, TRUE),
  ('Chaouachi', 'Leila',   'conseil@haffouz.tn',       '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'conseil',               NULL, TRUE),
  ('Marzouki',  'Nizar',   'tutelle@haffouz.tn',       '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'tutelle',               NULL, TRUE),
  ('Laabidi',   'Asma',    'sub1@haffouz.tn',          '$2a$10$DJC43dyCaF1ff4fIktFHG.l.ft4F4g414sxFrXRfUC9lMYkWxmdHe', 'subordonne',            2, TRUE)
ON CONFLICT (email) DO NOTHING;

-- ── Budget entries — historical data (4 past years + current) ──────────────
-- We insert annual entries (mois IS NULL) for each article × each year.
-- We also insert monthly breakdown for the current year.

DO $$
DECLARE
  cur_year  INT := EXTRACT(YEAR FROM NOW())::INT;
  yr        INT;
  art       RECORD;
  prev      NUMERIC;
  real_val  NUMERIC;
  growth    NUMERIC;
BEGIN
  FOR yr IN (cur_year - 4)..(cur_year) LOOP
    FOR art IN SELECT id, code, type FROM articles_budgetaires WHERE annee = cur_year LOOP
      -- Base amounts vary by article type and add ~5% growth per year
      growth := 1 + (yr - (cur_year - 4)) * 0.05;

      IF art.type = 'recette' THEN
        CASE
          WHEN art.code = '11-111' THEN prev := 52000  * growth;
          WHEN art.code = '11-112' THEN prev := 14000  * growth;
          WHEN art.code = '11-113' THEN prev := 8500   * growth;
          WHEN art.code = '11-114' THEN prev := 6200   * growth;
          WHEN art.code = '11-115' THEN prev := 18000  * growth;
          WHEN art.code = '12-210' THEN prev := 120000 * growth;
          WHEN art.code = '13-210' THEN prev := 22000  * growth;
          WHEN art.code = '13-211' THEN prev := 4500   * growth;
          WHEN art.code = '21-100' THEN prev := 80000  * growth;
          WHEN art.code = '22-100' THEN prev := 50000  * growth;
          ELSE prev := 5000 * growth;
        END CASE;
      ELSE -- depense
        CASE
          WHEN art.code = '30-100' THEN prev := 190000 * growth;
          WHEN art.code = '30-200' THEN prev := 45000  * growth;
          WHEN art.code = '31-100' THEN prev := 8000   * growth;
          WHEN art.code = '31-200' THEN prev := 12000  * growth;
          WHEN art.code = '31-300' THEN prev := 18000  * growth;
          WHEN art.code = '32-100' THEN prev := 25000  * growth;
          WHEN art.code = '32-200' THEN prev := 9000   * growth;
          WHEN art.code = '33-100' THEN prev := 15000  * growth;
          WHEN art.code = '40-100' THEN prev := 65000  * growth;
          WHEN art.code = '40-200' THEN prev := 40000  * growth;
          WHEN art.code = '40-300' THEN prev := 22000  * growth;
          WHEN art.code = '41-100' THEN prev := 35000  * growth;
          WHEN art.code = '41-200' THEN prev := 12000  * growth;
          ELSE prev := 8000 * growth;
        END CASE;
      END IF;

      -- Realise is 85-98% of previsionnel (varies by year and type)
      real_val := ROUND(prev * (0.85 + (yr % 3) * 0.04 + RANDOM() * 0.05), 3);

      INSERT INTO budget_entries (article_id, annee, mois, montant_previsionnel, montant_realise, source)
      VALUES (art.id, yr, NULL, ROUND(prev, 3), real_val, 'adab')
      ON CONFLICT (article_id, annee, mois) DO UPDATE
        SET montant_previsionnel = EXCLUDED.montant_previsionnel,
            montant_realise      = EXCLUDED.montant_realise;
    END LOOP;
  END LOOP;
END $$;

-- Monthly breakdown for the current year (mois 1-12)
DO $$
DECLARE
  cur_year INT := EXTRACT(YEAR FROM NOW())::INT;
  m        INT;
  art      RECORD;
  annual   RECORD;
  monthly_prev NUMERIC;
  monthly_real NUMERIC;
BEGIN
  FOR m IN 1..12 LOOP
    FOR art IN SELECT id FROM articles_budgetaires WHERE annee = cur_year LOOP
      SELECT montant_previsionnel, montant_realise
        INTO annual
        FROM budget_entries
       WHERE article_id = art.id AND annee = cur_year AND mois IS NULL;

      IF annual IS NULL THEN CONTINUE; END IF;

      monthly_prev := ROUND(annual.montant_previsionnel / 12, 3);
      -- Only fill months up to current month with realise
      IF m <= EXTRACT(MONTH FROM NOW()) THEN
        monthly_real := ROUND(monthly_prev * (0.90 + RANDOM() * 0.15), 3);
      ELSE
        monthly_real := 0;
      END IF;

      INSERT INTO budget_entries (article_id, annee, mois, montant_previsionnel, montant_realise, source)
      VALUES (art.id, cur_year, m, monthly_prev, monthly_real, 'adab')
      ON CONFLICT (article_id, annee, mois) DO UPDATE
        SET montant_previsionnel = EXCLUDED.montant_previsionnel,
            montant_realise      = EXCLUDED.montant_realise;
    END LOOP;
  END LOOP;
END $$;

-- ── Budget prévisionnel N+1 — some articles with workflow progression ────────
DO $$
DECLARE
  next_year  INT := EXTRACT(YEAR FROM NOW())::INT + 1;
  art        RECORD;
  svc        NUMERIC;
  dir_id     INT;
  com_id     INT;
  statut     VARCHAR(30);
  idx        INT := 0;
BEGIN
  SELECT id INTO dir_id FROM directions ORDER BY id LIMIT 1;
  SELECT id INTO com_id FROM commissions ORDER BY id LIMIT 1;

  FOR art IN SELECT id, code, type FROM articles_budgetaires WHERE annee = next_year LOOP
    -- Rotate statuts to test full workflow
    statut := CASE (idx % 6)
      WHEN 0 THEN 'en_cours'
      WHEN 1 THEN 'soumis'
      WHEN 2 THEN 'commission'
      WHEN 3 THEN 'bureau'
      WHEN 4 THEN 'conseil'
      ELSE         'approuve'
    END;

    IF art.type = 'recette' THEN
      svc := ROUND((50000 + idx * 1200) * 1.03, 3);
    ELSE
      svc := ROUND((30000 + idx * 800) * 1.03, 3);
    END IF;

    INSERT INTO budget_previsionnel
      (article_id, annee_cible, direction_id, commission_id,
       montant_service, montant_commission, montant_bureau, montant_conseil, montant_final, statut)
    VALUES
      (art.id, next_year, dir_id, com_id,
       svc,
       CASE WHEN statut IN ('commission','bureau','conseil','approuve') THEN ROUND(svc * 0.97, 3) ELSE NULL END,
       CASE WHEN statut IN ('bureau','conseil','approuve')              THEN ROUND(svc * 0.95, 3) ELSE NULL END,
       CASE WHEN statut IN ('conseil','approuve')                       THEN ROUND(svc * 0.93, 3) ELSE NULL END,
       CASE WHEN statut = 'approuve'                                    THEN ROUND(svc * 0.93, 3) ELSE NULL END,
       statut)
    ON CONFLICT (article_id, annee_cible) DO UPDATE
      SET statut = EXCLUDED.statut,
          montant_service    = EXCLUDED.montant_service,
          montant_commission = EXCLUDED.montant_commission,
          montant_bureau     = EXCLUDED.montant_bureau,
          montant_conseil    = EXCLUDED.montant_conseil,
          montant_final      = EXCLUDED.montant_final;

    idx := idx + 1;
  END LOOP;
END $$;

-- ── Sanity-check queries ─────────────────────────────────────────────────────
/*
SELECT COUNT(*)                 FROM budget_users;          -- 8
SELECT COUNT(*)                 FROM articles_budgetaires;  -- 23 × 3 years = 69
SELECT COUNT(*)                 FROM budget_entries;        -- annual: 23×5 + monthly: 23×12
SELECT COUNT(*), statut         FROM budget_previsionnel GROUP BY statut;

-- 5-year dashboard
SELECT annee,
  SUM(CASE WHEN type='recette' THEN be.montant_realise ELSE 0 END) AS recettes,
  SUM(CASE WHEN type='depense' THEN be.montant_realise ELSE 0 END) AS depenses
FROM budget_entries be
JOIN articles_budgetaires ab ON ab.id = be.article_id
WHERE be.mois IS NULL
GROUP BY annee ORDER BY annee;
*/
