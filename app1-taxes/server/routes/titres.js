const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// GET /api/titres
router.get('/', async (req, res, next) => {
  try {
    const { annee, statut, type, local_id } = req.query;
    const where = [];
    const params = [];
    if (annee) { params.push(+annee); where.push(`t.annee = $${params.length}`); }
    if (statut) { params.push(statut); where.push(`t.statut = $${params.length}`); }
    if (type) { params.push(type); where.push(`t.type_taxe = $${params.length}`); }
    if (local_id) { params.push(+local_id); where.push(`t.local_id = $${params.length}`); }
    const sql = `SELECT t.*, l.nom_commercial, l.nom_gerant
                 FROM titres_perception t
                 LEFT JOIN locals l ON l.id = t.local_id
                 ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                 ORDER BY t.id DESC LIMIT 500`;
    const { rows } = await db.query(sql, params);
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT t.*, l.nom_commercial, l.nom_gerant, l.adresse
       FROM titres_perception t JOIN locals l ON l.id = t.local_id
       WHERE t.id=$1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// POST /api/titres/generate — generate all titres for a year
router.post('/generate', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const { annee } = req.body;
    if (!annee) return res.status(400).json({ error: 'annee required' });

    const created = [];
    // TCL
    const tcl = await db.query('SELECT local_id, montant_annuel FROM tcl WHERE annee=$1', [annee]);
    for (const r of tcl.rows) created.push(['TCL', r.local_id, r.montant_annuel, annee, req.user.userId]);
    // OPVP
    const opvp = await db.query('SELECT local_id, montant_annuel FROM opvp WHERE annee=$1', [annee]);
    for (const r of opvp.rows) created.push(['OPVP', r.local_id, r.montant_annuel, annee, req.user.userId]);
    // TP (sum per local)
    const tp = await db.query(
      'SELECT local_id, SUM(montant_annuel) AS montant FROM tp WHERE annee=$1 GROUP BY local_id',
      [annee]
    );
    for (const r of tp.rows) created.push(['TP', r.local_id, r.montant, annee, req.user.userId]);
    // CONM
    const conm = await db.query('SELECT local_id, montant_annuel FROM conm WHERE annee=$1', [annee]);
    for (const r of conm.rows) created.push(['CONM', r.local_id, r.montant_annuel, annee, req.user.userId]);
    // Locations
    const loc = await db.query('SELECT local_id, loyer_annuel FROM locations WHERE annee=$1', [annee]);
    for (const r of loc.rows) created.push(['LOCATION', r.local_id, r.loyer_annuel, annee, req.user.userId]);

    let count = 0;
    for (const [type, local_id, montant, yr, uid] of created) {
      const exist = await db.query(
        'SELECT 1 FROM titres_perception WHERE local_id=$1 AND type_taxe=$2 AND annee=$3',
        [local_id, type, yr]
      );
      if (exist.rowCount) continue;
      await db.query(
        `INSERT INTO titres_perception (local_id, type_taxe, montant_annuel, montant_total, annee, created_by)
         VALUES ($1,$2,$3,$3,$4,$5)`,
        [local_id, type, montant, yr, uid]
      );
      count++;
    }
    res.json({ generated: count });
  } catch (e) { next(e); }
});

router.put('/:id/annuler', requireRole('admin'), async (req, res, next) => {
  try {
    await db.query("UPDATE titres_perception SET statut='annule' WHERE id=$1", [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
