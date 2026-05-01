const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const db      = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired, requireRole('admin'));

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

// GET /api/admin/commune
router.get('/commune', async (_req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM commune_info LIMIT 1');
    res.json(rows[0] || {});
  } catch (e) { next(e); }
});

// PUT /api/admin/commune
router.put('/commune', async (req, res, next) => {
  try {
    const { nom, gouvernorat, population, email, telephone, coordonnees } = req.body;
    const { rows } = await db.query(
      `UPDATE commune_info SET nom=$1, gouvernorat=$2, population=$3, email=$4, telephone=$5, coordonnees=$6
       WHERE id=1 RETURNING *`,
      [nom, gouvernorat, population, email, telephone, coordonnees]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// POST /api/admin/commune/logo — upload logo
router.post('/commune/logo', upload.single('logo'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Fichier requis' });
    const url = `/uploads/${path.basename(req.file.path)}`;
    await db.query('UPDATE commune_info SET logo_url=$1 WHERE id=1', [url]);
    res.json({ logo_url: url });
  } catch (e) { next(e); }
});

// GET /api/admin/directions
router.get('/directions', async (_req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT d.*, c.nom AS commission_nom FROM directions d LEFT JOIN commissions c ON c.id=d.commission_id ORDER BY d.id`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// GET /api/admin/commissions
router.get('/commissions', async (_req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM commissions ORDER BY id');
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
