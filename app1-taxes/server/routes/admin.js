const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired, requireRole('admin'));

// Users
router.get('/users', async (_req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT id, nom, prenom, email, role, articles_autorises, actif FROM taxes_users ORDER BY id'
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/users', async (req, res, next) => {
  try {
    const { nom, prenom, email, password, role, articles_autorises } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO taxes_users (nom, prenom, email, password_hash, role, articles_autorises)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, nom, prenom, email, role, articles_autorises, actif`,
      [nom, prenom, email, hash, role, articles_autorises || null]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/users/:id', async (req, res, next) => {
  try {
    const { nom, prenom, email, role, articles_autorises, actif, password } = req.body;
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await db.query('UPDATE taxes_users SET password_hash=$1 WHERE id=$2', [hash, req.params.id]);
    }
    const { rows } = await db.query(
      `UPDATE taxes_users SET nom=$1, prenom=$2, email=$3, role=$4, articles_autorises=$5, actif=$6
       WHERE id=$7 RETURNING id, nom, prenom, email, role, articles_autorises, actif`,
      [nom, prenom, email, role, articles_autorises || null, actif, req.params.id]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// Articles budgétaires — owned by App #2 in the shared DB.
// Read-only here (distinct codes, most-recent libellé). Manage in App #2.
router.get('/articles', async (_req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT DISTINCT ON (code) id, code, libelle
       FROM articles_budgetaires
       ORDER BY code, annee DESC`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/articles', (_req, res) => {
  res.status(410).json({
    error: 'Articles budgétaires are now managed in App #2 (budget.haffouz.tn).',
  });
});

module.exports = router;
