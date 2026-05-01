const express = require('express');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// Overall dashboard stats
router.get('/dashboard', async (req, res, next) => {
  try {
    const year = +(req.query.annee || new Date().getFullYear());
    const [locals, titres, paid, unpaid, monthly] = await Promise.all([
      db.query('SELECT COUNT(*)::int AS c FROM locals WHERE actif=TRUE'),
      db.query('SELECT COALESCE(SUM(montant_total),0)::numeric AS s FROM titres_perception WHERE annee=$1', [year]),
      db.query(
        `SELECT COALESCE(SUM(q.montant_paye),0)::numeric AS s
         FROM quittances q JOIN titres_perception t ON t.id=q.titre_id
         WHERE t.annee=$1 AND q.annulee=FALSE`,
        [year]
      ),
      db.query(
        `SELECT COUNT(*)::int AS c FROM titres_perception WHERE annee=$1 AND statut IN ('emis','partiel')`,
        [year]
      ),
      db.query(
        `SELECT EXTRACT(MONTH FROM q.date_paiement)::int AS mois,
                COALESCE(SUM(q.montant_paye),0)::numeric AS total
         FROM quittances q JOIN titres_perception t ON t.id=q.titre_id
         WHERE t.annee=$1 AND q.annulee=FALSE
         GROUP BY mois ORDER BY mois`,
        [year]
      ),
    ]);
    const total = parseFloat(titres.rows[0].s) || 0;
    const collected = parseFloat(paid.rows[0].s) || 0;
    res.json({
      annee: year,
      nb_locals: locals.rows[0].c,
      total_titres: total,
      total_encaisse: collected,
      taux_recouvrement: total > 0 ? +((collected / total) * 100).toFixed(2) : 0,
      nb_impayes: unpaid.rows[0].c,
      monthly: monthly.rows,
    });
  } catch (e) { next(e); }
});

router.get('/recouvrement', async (req, res, next) => {
  try {
    const year = +(req.query.annee || new Date().getFullYear());
    const { rows } = await db.query(
      `SELECT t.type_taxe,
              COALESCE(SUM(t.montant_total),0)::numeric AS emis,
              COALESCE(SUM(CASE WHEN q.annulee=FALSE THEN q.montant_paye ELSE 0 END),0)::numeric AS encaisse
       FROM titres_perception t
       LEFT JOIN quittances q ON q.titre_id = t.id
       WHERE t.annee=$1
       GROUP BY t.type_taxe`,
      [year]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/comparaison', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT annee, COALESCE(SUM(montant_total),0)::numeric AS total
       FROM titres_perception GROUP BY annee ORDER BY annee DESC LIMIT 5`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/previsions', async (req, res, next) => {
  try {
    const year = +(req.query.annee || new Date().getFullYear());
    const { rows } = await db.query(
      `SELECT t.type_taxe,
              COALESCE(SUM(t.montant_total),0)::numeric AS previsionnel,
              COALESCE(SUM(CASE WHEN q.annulee=FALSE THEN q.montant_paye ELSE 0 END),0)::numeric AS realise
       FROM titres_perception t
       LEFT JOIN quittances q ON q.titre_id=t.id
       WHERE t.annee=$1 GROUP BY t.type_taxe`,
      [year]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
