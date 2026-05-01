const router = require('express').Router();
const db = require('../db');
const { authRequired } = require('../middleware/auth');

// GET /api/terrain/baremes — download all rates (for offline use in the PWA)
router.get('/', authRequired, async (_req, res) => {
  const { rows } = await db.query(
    `SELECT type_taxe, clef, taux, annee FROM terrain_baremes ORDER BY type_taxe, clef`
  );
  // Shape into a lookup map the client can cache
  const map = {};
  for (const r of rows) {
    map[r.type_taxe] = map[r.type_taxe] || {};
    map[r.type_taxe][r.clef] = { taux: Number(r.taux), annee: r.annee };
  }
  res.json({ annee: new Date().getFullYear(), baremes: map, raw: rows });
});

module.exports = router;
