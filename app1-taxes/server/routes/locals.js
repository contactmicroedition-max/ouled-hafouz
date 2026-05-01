const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_IMAGE = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);
const upload = multer({
  storage: multer.diskStorage({
    destination: (_r, _f, cb) => cb(null, uploadDir),
    filename: (_r, f, cb) => {
      const ext = path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 8);
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_r, f, cb) => {
    if (!ALLOWED_IMAGE.has(f.mimetype)) return cb(new Error('Type de fichier non autorisé'));
    cb(null, true);
  },
});

// GET /api/locals — list w/ filters
router.get('/', async (req, res, next) => {
  try {
    const { zone, activite, actif, q, limit = 100, offset = 0 } = req.query;
    const where = [];
    const params = [];
    if (zone) { params.push(zone); where.push(`zone = $${params.length}`); }
    if (activite) { params.push(activite); where.push(`activite = $${params.length}`); }
    if (actif !== undefined) { params.push(actif === 'true'); where.push(`actif = $${params.length}`); }
    if (q) {
      params.push(`%${q}%`);
      where.push(`(nom_commercial ILIKE $${params.length} OR nom_gerant ILIKE $${params.length} OR matricule_fiscal ILIKE $${params.length})`);
    }
    const sql = `SELECT * FROM locals ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                 ORDER BY id DESC LIMIT ${+limit} OFFSET ${+offset}`;
    const { rows } = await db.query(sql, params);
    const count = await db.query(
      `SELECT COUNT(*)::int AS c FROM locals ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`,
      params
    );
    res.json({ data: rows, total: count.rows[0].c });
  } catch (e) { next(e); }
});

// GET /api/locals/:id — single local + all taxes
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const local = await db.query('SELECT * FROM locals WHERE id = $1', [id]);
    if (!local.rows[0]) return res.status(404).json({ error: 'Not found' });
    const [tcl, opvp, tp, conm, location, titres] = await Promise.all([
      db.query('SELECT * FROM tcl WHERE local_id = $1 ORDER BY annee DESC', [id]),
      db.query('SELECT * FROM opvp WHERE local_id = $1 ORDER BY annee DESC', [id]),
      db.query('SELECT * FROM tp WHERE local_id = $1 ORDER BY annee DESC', [id]),
      db.query('SELECT * FROM conm WHERE local_id = $1 ORDER BY annee DESC', [id]),
      db.query('SELECT * FROM locations WHERE local_id = $1 ORDER BY annee DESC', [id]),
      db.query('SELECT * FROM titres_perception WHERE local_id = $1 ORDER BY annee DESC', [id]),
    ]);
    res.json({
      local: local.rows[0],
      tcl: tcl.rows,
      opvp: opvp.rows,
      tp: tp.rows,
      conm: conm.rows,
      location: location.rows,
      titres: titres.rows,
    });
  } catch (e) { next(e); }
});

// POST /api/locals
router.post('/', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const f = req.body;
    const { rows } = await db.query(
      `INSERT INTO locals (nom_commercial, nom_gerant, prenom_gerant, cin_gerant, telephone,
        nom_proprietaire, adresse, numero_rue, zone, activite, photo_url, latitude, longitude, matricule_fiscal)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [f.nom_commercial, f.nom_gerant, f.prenom_gerant, f.cin_gerant, f.telephone,
       f.nom_proprietaire, f.adresse, f.numero_rue, f.zone, f.activite, f.photo_url || null,
       f.latitude || null, f.longitude || null, f.matricule_fiscal]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

// PUT /api/locals/:id
router.put('/:id', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const f = req.body;
    const { rows } = await db.query(
      `UPDATE locals SET nom_commercial=$1, nom_gerant=$2, prenom_gerant=$3, cin_gerant=$4,
        telephone=$5, nom_proprietaire=$6, adresse=$7, numero_rue=$8, zone=$9, activite=$10,
        latitude=$11, longitude=$12, matricule_fiscal=$13
       WHERE id=$14 RETURNING *`,
      [f.nom_commercial, f.nom_gerant, f.prenom_gerant, f.cin_gerant, f.telephone,
       f.nom_proprietaire, f.adresse, f.numero_rue, f.zone, f.activite,
       f.latitude || null, f.longitude || null, f.matricule_fiscal, req.params.id]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// DELETE /api/locals/:id — soft delete
router.delete('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await db.query('UPDATE locals SET actif = FALSE WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// POST /api/locals/:id/photo
router.post('/:id/photo', upload.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const url = `/uploads/${path.basename(req.file.path)}`;
    await db.query('UPDATE locals SET photo_url = $1 WHERE id = $2', [url, req.params.id]);
    res.json({ photo_url: url });
  } catch (e) { next(e); }
});

module.exports = router;
