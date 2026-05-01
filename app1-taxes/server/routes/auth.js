const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email + password required' });

    const { rows } = await db.query(
      'SELECT id, nom, prenom, email, password_hash, role, actif FROM taxes_users WHERE email = $1',
      [email]
    );
    const u = rows[0];
   
    if (!u || !u.actif) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, u.password_hash);
    
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: u.id, role: u.role, app: 'taxes' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      token,
      user: { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email, role: u.role },
    });
  } catch (e) { next(e); }
});

router.post('/logout', (_req, res) => res.json({ ok: true }));

module.exports = router;
