const express = require('express');
const db      = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

router.get('/', async (req, res, next) => {
  try {
    const { annee, type } = req.query;
    const where = []; const params = [];
    if (annee) { params.push(+annee); where.push(`annee = $${params.length}`); }
    if (type)  { params.push(type);   where.push(`type = $${params.length}`);  }
    const { rows } = await db.query(
      `SELECT * FROM articles_budgetaires ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
       ORDER BY type, code`, params
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', requireRole('admin'), async (req, res, next) => {
  try {
    const { code, libelle, type, annee, section, chapitre, article } = req.body;
    const { rows } = await db.query(
      `INSERT INTO articles_budgetaires (code, libelle, type, annee, section, chapitre, article)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (code,annee) DO UPDATE SET libelle=EXCLUDED.libelle, type=EXCLUDED.type,
         section=EXCLUDED.section, chapitre=EXCLUDED.chapitre, article=EXCLUDED.article
       RETURNING *`,
      [code, libelle, type, annee, section, chapitre, article]
    );
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

router.put('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const { libelle, section, chapitre, article } = req.body;
    const { rows } = await db.query(
      `UPDATE articles_budgetaires SET libelle=$1, section=$2, chapitre=$3, article=$4
       WHERE id=$5 RETURNING *`,
      [libelle, section, chapitre, article, req.params.id]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
