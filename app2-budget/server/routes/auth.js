const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../db');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email + mot de passe requis' });
    const { rows } = await db.query(
      `SELECT id, nom, prenom, email, password_hash, role, direction_id, articles_autorises, actif
       FROM budget_users WHERE email = $1`, [email]
    );
    const u = rows[0];
    if (!u || !u.actif) return res.status(401).json({ error: 'Identifiants invalides' });
    if (!(await bcrypt.compare(password, u.password_hash)))
      return res.status(401).json({ error: 'Identifiants invalides' });

    const token = jwt.sign(
      { userId: u.id, role: u.role, directionId: u.direction_id, app: 'budget' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    res.json({
      token,
      user: { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email,
              role: u.role, direction_id: u.direction_id, articles_autorises: u.articles_autorises },
    });
  } catch (e) { next(e); }
});

router.post('/logout', (_req, res) => res.json({ ok: true }));

module.exports = router;
