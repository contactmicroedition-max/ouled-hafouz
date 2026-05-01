const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

function genNum() {
  return 'Q' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 1_000_000).toString().padStart(6, '0');
}

// POST /api/quittances — record payment
router.post('/', requireRole('admin', 'receveur'), async (req, res, next) => {
  try {
    const { titre_id, montant_paye, mode_paiement, reference_cheque } = req.body;
    const titre = await db.query('SELECT * FROM titres_perception WHERE id=$1', [titre_id]);
    if (!titre.rows[0]) return res.status(404).json({ error: 'Titre introuvable' });

    const numero = genNum();
    const { rows } = await db.query(
      `INSERT INTO quittances (titre_id, numero_quittance, montant_paye, mode_paiement, reference_cheque, encaisse_par)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [titre_id, numero, montant_paye, mode_paiement, reference_cheque || null, req.user.userId]
    );

    const paidAgg = await db.query(
      'SELECT COALESCE(SUM(montant_paye),0)::numeric AS p FROM quittances WHERE titre_id=$1 AND annulee=FALSE',
      [titre_id]
    );
    const paid = parseFloat(paidAgg.rows[0].p);
    const total = parseFloat(titre.rows[0].montant_total);
    let statut = 'partiel';
    if (paid >= total) statut = 'paye';
    else if (paid === 0) statut = 'emis';
    await db.query('UPDATE titres_perception SET statut=$1 WHERE id=$2', [statut, titre_id]);

    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

// GET /api/quittances/journalier
router.get('/journalier', async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const { rows } = await db.query(
      `SELECT q.*, t.type_taxe, t.annee, l.nom_commercial
       FROM quittances q
       JOIN titres_perception t ON t.id = q.titre_id
       LEFT JOIN locals l ON l.id = t.local_id
       WHERE DATE(q.date_paiement) = $1 AND q.annulee=FALSE
       ORDER BY q.date_paiement DESC`,
      [date]
    );
    const total = rows.reduce((s, r) => s + parseFloat(r.montant_paye), 0);
    res.json({ date, quittances: rows, total });
  } catch (e) { next(e); }
});

// GET /api/quittances/recap
router.get('/recap', async (req, res, next) => {
  try {
    const { annee = new Date().getFullYear() } = req.query;
    const { rows } = await db.query(
      `SELECT t.type_taxe, COUNT(*)::int AS nb, COALESCE(SUM(q.montant_paye),0)::numeric AS total
       FROM quittances q
       JOIN titres_perception t ON t.id = q.titre_id
       WHERE t.annee=$1 AND q.annulee=FALSE
       GROUP BY t.type_taxe ORDER BY t.type_taxe`,
      [annee]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.put('/:id/annuler', requireRole('admin'), async (req, res, next) => {
  try {
    await db.query('UPDATE quittances SET annulee=TRUE WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get('/:id/duplicate', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT q.*, t.type_taxe, t.montant_total, l.nom_commercial, l.nom_gerant, l.adresse
       FROM quittances q
       JOIN titres_perception t ON t.id = q.titre_id
       LEFT JOIN locals l ON l.id = t.local_id
       WHERE q.id=$1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
