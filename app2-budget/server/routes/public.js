/**
 * Public front-office — no auth required.
 * Exposes commune info and aggregated budget data for the open-data dashboard.
 */
const express  = require('express');
const ExcelJS  = require('exceljs');
const db       = require('../db');

const router = express.Router();

// GET /api/public/commune
router.get('/commune', async (_req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM commune_info LIMIT 1');
    res.json(rows[0] || {});
  } catch (e) { next(e); }
});

// Helper: aggregate entries by year & type
async function getAggregates(type, years) {
  const { rows } = await db.query(
    `SELECT be.annee,
            COALESCE(SUM(be.montant_previsionnel), 0)::numeric AS previsionnel,
            COALESCE(SUM(be.montant_realise),      0)::numeric AS realise
     FROM budget_entries be
     JOIN articles_budgetaires ab ON ab.id = be.article_id
     WHERE ab.type = $1 AND be.annee = ANY($2) AND be.mois IS NULL
     GROUP BY be.annee ORDER BY be.annee`,
    [type, years]
  );
  return rows;
}

function lastFiveYears() {
  const y = new Date().getFullYear();
  return [y - 4, y - 3, y - 2, y - 1, y];
}

// GET /api/public/budget/recettes
router.get('/budget/recettes', async (_req, res, next) => {
  try {
    res.json(await getAggregates('recette', lastFiveYears()));
  } catch (e) { next(e); }
});

// GET /api/public/budget/depenses
router.get('/budget/depenses', async (_req, res, next) => {
  try {
    res.json(await getAggregates('depense', lastFiveYears()));
  } catch (e) { next(e); }
});

// GET /api/public/budget/mensuel/:annee
router.get('/budget/mensuel/:annee', async (req, res, next) => {
  try {
    const annee = +req.params.annee;
    const { rows } = await db.query(
      `SELECT ab.type, be.mois,
              COALESCE(SUM(be.montant_previsionnel),0)::numeric AS previsionnel,
              COALESCE(SUM(be.montant_realise),0)::numeric      AS realise
       FROM budget_entries be
       JOIN articles_budgetaires ab ON ab.id = be.article_id
       WHERE be.annee = $1 AND be.mois IS NOT NULL
       GROUP BY ab.type, be.mois ORDER BY ab.type, be.mois`,
      [annee]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// GET /api/public/indicateurs
router.get('/indicateurs', async (req, res, next) => {
  try {
    const year  = +(req.query.annee || new Date().getFullYear());
    const years = [year - 1, year];

    const [recAgg, depAgg, commune] = await Promise.all([
      getAggregates('recette',  years),
      getAggregates('depense',  years),
      db.query('SELECT population FROM commune_info LIMIT 1'),
    ]);

    function find(arr, y) { return arr.find((r) => +r.annee === y) || { previsionnel: 0, realise: 0 }; }

    const rN   = find(recAgg, year);
    const rN1  = find(recAgg, year - 1);
    const dN   = find(depAgg, year);
    const pop  = commune.rows[0]?.population || 1;

    // Recettes propres = recettes hors subventions (article starts with 11 or 13)
    const { rows: rp } = await db.query(
      `SELECT COALESCE(SUM(be.montant_realise),0)::numeric AS rp
       FROM budget_entries be
       JOIN articles_budgetaires ab ON ab.id = be.article_id
       WHERE ab.type='recette' AND be.annee=$1 AND be.mois IS NULL
         AND (ab.code LIKE '11-%' OR ab.code LIKE '13-%')`, [year]
    );

    // Depenses investissement
    const { rows: di } = await db.query(
      `SELECT COALESCE(SUM(be.montant_realise),0)::numeric AS di,
              COALESCE(SUM(be.montant_previsionnel),0)::numeric AS dp
       FROM budget_entries be
       JOIN articles_budgetaires ab ON ab.id = be.article_id
       WHERE ab.type='depense' AND be.annee=$1 AND be.mois IS NULL
         AND ab.section='Investissement'`, [year]
    );

    const recPrev  = parseFloat(rN.previsionnel)  || 0;
    const recReal  = parseFloat(rN.realise)        || 0;
    const depReal  = parseFloat(dN.realise)        || 0;
    const recPropres = parseFloat(rp.rows[0].rp)   || 0;
    const depInvest  = parseFloat(di.rows[0].di)   || 0;
    const recN1    = parseFloat(rN1.realise)        || 0;

    res.json([
      {
        id: 'taux_recouvrement',
        label: 'Taux de recouvrement',
        valeur: recPrev > 0 ? +((recReal / recPrev) * 100).toFixed(2) : 0,
        unite: '%',
        formule: 'Réalisé / Prévisionnel × 100',
      },
      {
        id: 'recettes_propres_hab',
        label: 'Recettes propres / habitant',
        valeur: +(recPropres / pop).toFixed(3),
        unite: 'DT/hab',
        formule: 'Recettes propres / Population',
      },
      {
        id: 'ratio_invest',
        label: "Ratio d'investissement",
        valeur: depReal > 0 ? +((depInvest / depReal) * 100).toFixed(2) : 0,
        unite: '%',
        formule: 'Dépenses invest. / Dépenses total × 100',
      },
      {
        id: 'evolution_recettes',
        label: 'Évolution des recettes',
        valeur: recN1 > 0 ? +(((recReal - recN1) / recN1) * 100).toFixed(2) : 0,
        unite: '%',
        formule: '(Recettes N − Recettes N-1) / Recettes N-1 × 100',
      },
      {
        id: 'excedent_deficit',
        label: 'Excédent / Déficit',
        valeur: +(recReal - depReal).toFixed(3),
        unite: 'DT',
        formule: 'Recettes total − Dépenses total',
      },
    ]);
  } catch (e) { next(e); }
});

// GET /api/public/export/excel
router.get('/export/excel', async (req, res, next) => {
  try {
    const years = lastFiveYears();
    const [rec, dep] = await Promise.all([
      getAggregates('recette', years),
      getAggregates('depense', years),
    ]);

    const wb = new ExcelJS.Workbook();
    wb.creator = 'Commune de Ouled Haffouz';

    function sheet(name, data) {
      const ws = wb.addWorksheet(name);
      ws.columns = [
        { header: 'Année',        key: 'annee',        width: 10 },
        { header: 'Prévisionnel', key: 'previsionnel', width: 18 },
        { header: 'Réalisé',      key: 'realise',      width: 18 },
      ];
      ws.getRow(1).font = { bold: true };
      data.forEach((r) => ws.addRow({ annee: r.annee, previsionnel: +r.previsionnel, realise: +r.realise }));
    }

    sheet('Recettes', rec);
    sheet('Dépenses', dep);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=budget_haffouz.xlsx');
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { next(e); }
});

// GET /api/public/export/csv
router.get('/export/csv', async (req, res, next) => {
  try {
    const years = lastFiveYears();
    const [rec, dep] = await Promise.all([
      getAggregates('recette', years),
      getAggregates('depense', years),
    ]);
    const lines = ['type,annee,previsionnel,realise'];
    rec.forEach((r) => lines.push(`recette,${r.annee},${r.previsionnel},${r.realise}`));
    dep.forEach((r) => lines.push(`depense,${r.annee},${r.previsionnel},${r.realise}`));
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=budget_haffouz.csv');
    res.send(lines.join('\n'));
  } catch (e) { next(e); }
});

module.exports = router;
