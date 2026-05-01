const express = require('express');
const bcrypt  = require('bcryptjs');
const db      = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired, requireRole('admin'));

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT u.id, u.nom, u.prenom, u.email, u.role, u.direction_id,
              u.articles_autorises, u.actif, d.nom AS direction_nom
       FROM budget_users u
       LEFT JOIN directions d ON d.id = u.direction_id
       ORDER BY u.id`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { nom, prenom, email, password, role, direction_id, articles_autorises } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO budget_users (nom, prenom, email, password_hash, role, direction_id, articles_autorises)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, nom, prenom, email, role, direction_id, articles_autorises, actif`,
      [nom, prenom, email, hash, role, direction_id || null, articles_autorises || null]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { nom, prenom, email, role, direction_id, articles_autorises, actif, password } = req.body;
    if (password) {
      await db.query('UPDATE budget_users SET password_hash=$1 WHERE id=$2', [await bcrypt.hash(password, 10), req.params.id]);
    }
    const { rows } = await db.query(
      `UPDATE budget_users SET nom=$1, prenom=$2, email=$3, role=$4,
        direction_id=$5, articles_autorises=$6, actif=$7
       WHERE id=$8 RETURNING id, nom, prenom, email, role, direction_id, articles_autorises, actif`,
      [nom, prenom, email, role, direction_id || null, articles_autorises || null, actif, req.params.id]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
