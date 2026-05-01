const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis' });

  const { rows } = await db.query(
    `SELECT id, nom, prenom, email, password_hash, role, zone_assignee, actif
       FROM terrain_users WHERE email = $1`,
    [email.toLowerCase()]
  );
  const u = rows[0];
  if (!u || !u.actif) return res.status(401).json({ error: 'Identifiants invalides' });

  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) return res.status(401).json({ error: 'Identifiants invalides' });

  const token = jwt.sign(
    { userId: u.id, role: u.role, app: 'terrain' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '12h' }
  );
  res.json({
    token,
    user: { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: u.role, zone: u.zone_assignee },
  });
});

router.get('/me', authRequired, async (req, res) => {
  const { rows } = await db.query(
    `SELECT id, nom, prenom, email, role, zone_assignee AS zone
       FROM terrain_users WHERE id = $1`,
    [req.user.userId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
  res.json(rows[0]);
});

module.exports = router;
