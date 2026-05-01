const router = require('express').Router();
const db = require('../db');
const { authRequired } = require('../middleware/auth');

// GET /api/terrain/sessions — list my sessions (or all if supervisor/admin)
router.get('/', authRequired, async (req, res) => {
  const isSup = req.user.role === 'superviseur_terrain' || req.user.role === 'admin';
  const params = [];
  let where = '';
  if (!isSup) { params.push(req.user.userId); where = 'WHERE s.agent_id = $1'; }

  const { rows } = await db.query(
    `SELECT s.id, s.zone, s.libelle, s.date_debut, s.date_fin, s.statut,
            u.nom, u.prenom,
            (SELECT COUNT(*) FROM recensement_locaux l WHERE l.session_id = s.id) AS nb_locaux
       FROM recensement_sessions s
       JOIN terrain_users u ON u.id = s.agent_id
       ${where}
       ORDER BY s.date_debut DESC
       LIMIT 200`,
    params
  );
  res.json(rows);
});

// POST /api/terrain/sessions — start a new session
router.post('/', authRequired, async (req, res) => {
  const { zone, libelle } = req.body || {};
  const { rows } = await db.query(
    `INSERT INTO recensement_sessions (agent_id, zone, libelle)
     VALUES ($1,$2,$3) RETURNING *`,
    [req.user.userId, zone || null, libelle || null]
  );
  res.status(201).json(rows[0]);
});

// GET /api/terrain/sessions/:id — detail + locaux
router.get('/:id', authRequired, async (req, res) => {
  const { rows } = await db.query(
    `SELECT s.*, u.nom, u.prenom
       FROM recensement_sessions s
       JOIN terrain_users u ON u.id = s.agent_id
      WHERE s.id = $1`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Session introuvable' });
  const isSup = req.user.role === 'superviseur_terrain' || req.user.role === 'admin';
  if (!isSup && rows[0].agent_id !== req.user.userId) {
    return res.status(403).json({ error: 'Accès refusé' });
  }
  const { rows: locaux } = await db.query(
    `SELECT * FROM recensement_locaux WHERE session_id = $1 ORDER BY created_at DESC`,
    [req.params.id]
  );
  res.json({ ...rows[0], locaux });
});

// POST /api/terrain/sessions/:id/finish
router.post('/:id/finish', authRequired, async (req, res) => {
  const { rows } = await db.query(
    `UPDATE recensement_sessions
        SET statut = 'termine', date_fin = NOW()
      WHERE id = $1 AND agent_id = $2
      RETURNING *`,
    [req.params.id, req.user.userId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Session introuvable' });
  res.json(rows[0]);
});

module.exports = router;
