const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_IMAGE = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);
const storage = multer.diskStorage({
  destination: (_r, _f, cb) => cb(null, uploadDir),
  filename: (_r, f, cb) => {
    const ext = path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 8);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_r, f, cb) => {
    if (!ALLOWED_IMAGE.has(f.mimetype)) return cb(new Error('Type de fichier non autorisé'));
    cb(null, true);
  },
});

const FIELDS = [
  'nom_commercial','nom_gerant','prenom_gerant','cin_gerant','telephone',
  'nom_proprietaire','matricule_fiscal','adresse','zone','activite',
  'photo_url','latitude','longitude',
  'superficie_tcl','opvp_longueur','opvp_largeur','tp_items',
  'montant_tcl_estime','montant_opvp_estime','montant_tp_estime',
];

function buildInsert(body, sessionId) {
  const cols = ['session_id','client_uuid'];
  const vals = [sessionId, body.client_uuid || null];
  for (const f of FIELDS) {
    if (body[f] !== undefined) {
      cols.push(f);
      vals.push(f === 'tp_items' ? JSON.stringify(body[f] || []) : body[f]);
    }
  }
  const placeholders = cols.map((_, i) => `$${i + 1}`).join(',');
  const updates = cols.slice(2).map((c) => `${c} = EXCLUDED.${c}`).join(', ');
  return {
    text: `INSERT INTO recensement_locaux (${cols.join(',')})
           VALUES (${placeholders})
           ON CONFLICT (client_uuid) DO UPDATE SET ${updates}
           RETURNING *`,
    values: vals,
  };
}

// POST /api/terrain/locaux — submit one local
router.post('/', authRequired, async (req, res) => {
  const { session_id } = req.body || {};
  if (!session_id) return res.status(400).json({ error: 'session_id requis' });

  // verify ownership
  const { rows: sRows } = await db.query(
    `SELECT agent_id FROM recensement_sessions WHERE id = $1`, [session_id]
  );
  if (!sRows[0]) return res.status(404).json({ error: 'Session introuvable' });
  if (sRows[0].agent_id !== req.user.userId && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé' });
  }

  const q = buildInsert(req.body, session_id);
  const { rows } = await db.query(q.text, q.values);
  res.status(201).json(rows[0]);
});

// POST /api/terrain/locaux/sync — bulk offline sync
router.post('/sync', authRequired, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  if (!items.length) return res.json({ ok: true, synced: 0, errors: [] });

  const results = { synced: 0, errors: [] };
  for (const item of items) {
    try {
      if (!item.session_id || !item.client_uuid) {
        results.errors.push({ client_uuid: item.client_uuid, error: 'session_id/client_uuid manquant' });
        continue;
      }
      // ownership
      const { rows: sRows } = await db.query(
        `SELECT agent_id FROM recensement_sessions WHERE id = $1`, [item.session_id]
      );
      if (!sRows[0] || (sRows[0].agent_id !== req.user.userId && req.user.role !== 'admin')) {
        results.errors.push({ client_uuid: item.client_uuid, error: 'Session invalide' });
        continue;
      }
      const q = buildInsert(item, item.session_id);
      const { rows } = await db.query(q.text, q.values);
      results.synced += 1;
      results.ids = results.ids || {};
      results.ids[item.client_uuid] = rows[0].id;
    } catch (err) {
      results.errors.push({ client_uuid: item.client_uuid, error: err.message });
    }
  }
  res.json({ ok: true, ...results });
});

// POST /api/terrain/locaux/photo — upload a photo, returns URL
router.post('/photo', authRequired, upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Photo manquante' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
