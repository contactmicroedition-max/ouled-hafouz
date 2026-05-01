const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const db      = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_ADAB = new Set([
  'text/plain', 'text/csv', 'application/csv', 'application/vnd.ms-excel',
  'application/octet-stream',
]);
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_r, f, cb) => {
    const ok = ALLOWED_ADAB.has(f.mimetype) || /\.(csv|txt|tsv|adab)$/i.test(f.originalname);
    cb(ok ? null : new Error('Type de fichier ADAB non autorisé'), ok);
  },
});

// GET /api/entries — list with filters
router.get('/', async (req, res, next) => {
  try {
    const { annee, type, mois } = req.query;
    const where = []; const params = [];
    if (annee) { params.push(+annee); where.push(`be.annee=$${params.length}`); }
    if (type)  { params.push(type);   where.push(`ab.type=$${params.length}`);  }
    if (mois)  { params.push(+mois);  where.push(`be.mois=$${params.length}`);  }
    else       { where.push('be.mois IS NULL'); }

    const { rows } = await db.query(
      `SELECT be.*, ab.code, ab.libelle, ab.type, ab.section, ab.chapitre
       FROM budget_entries be
       JOIN articles_budgetaires ab ON ab.id = be.article_id
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
       ORDER BY ab.type, ab.code`,
      params
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /api/entries — manual entry (upsert)
router.post('/', requireRole('admin', 'responsable'), async (req, res, next) => {
  try {
    const { article_id, annee, mois = null, montant_previsionnel = 0, montant_realise = 0 } = req.body;
    const { rows } = await db.query(
      `INSERT INTO budget_entries (article_id, annee, mois, montant_previsionnel, montant_realise, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (article_id, annee, mois) DO UPDATE SET
         montant_previsionnel = EXCLUDED.montant_previsionnel,
         montant_realise      = EXCLUDED.montant_realise,
         updated_at           = NOW(),
         updated_by           = EXCLUDED.updated_by
       RETURNING *`,
      [article_id, annee, mois, montant_previsionnel, montant_realise, req.user.userId]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// POST /api/entries/import-adab — ADAB flat file CSV import
// Expected format: CODE_ARTICLE;MONTANT_PREVISIONNEL;MONTANT_REALISE;ANNEE[;MOIS]
router.post('/import-adab', requireRole('admin'), upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Fichier requis' });

    const content = fs.readFileSync(req.file.path, 'utf8');
    const lines   = content.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));

    let imported = 0;
    let errors   = [];

    for (const [i, line] of lines.entries()) {
      // Support ; or , or \t as separator
      const parts = line.split(/[;,\t]/);
      if (parts.length < 4) { errors.push(`Ligne ${i + 1}: format invalide`); continue; }

      const [rawCode, rawPrev, rawReal, rawAnnee, rawMois] = parts.map((p) => p.trim());
      const annee = +rawAnnee;
      const mois  = rawMois ? +rawMois : null;

      if (!annee || isNaN(annee)) { errors.push(`Ligne ${i + 1}: année invalide`); continue; }

      const artRes = await db.query(
        'SELECT id FROM articles_budgetaires WHERE code=$1 AND annee=$2',
        [rawCode, annee]
      );
      if (!artRes.rows[0]) { errors.push(`Ligne ${i + 1}: article ${rawCode} (${annee}) introuvable`); continue; }

      await db.query(
        `INSERT INTO budget_entries (article_id, annee, mois, montant_previsionnel, montant_realise, source, updated_by)
         VALUES ($1,$2,$3,$4,$5,'adab',$6)
         ON CONFLICT (article_id, annee, mois) DO UPDATE SET
           montant_previsionnel = EXCLUDED.montant_previsionnel,
           montant_realise      = EXCLUDED.montant_realise,
           source = 'adab', updated_at = NOW(), updated_by = EXCLUDED.updated_by`,
        [artRes.rows[0].id, annee, mois, +rawPrev || 0, +rawReal || 0, req.user.userId]
      );
      imported++;
    }

    fs.unlinkSync(req.file.path);
    res.json({ imported, errors });
  } catch (e) { next(e); }
});

module.exports = router;
