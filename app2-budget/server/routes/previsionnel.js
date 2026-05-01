/**
 * Budget preparation N+1 workflow.
 *
 * Statut flow:
 *   en_cours → soumis → commission → bureau → conseil → tutelle → approuve
 *
 * Roles allowed per transition:
 *   responsable/subordonne  → soumis
 *   commission_financiere   → commission
 *   bureau_conseil          → bureau
 *   conseil                 → conseil
 *   tutelle                 → tutelle / approuve
 */
const express = require('express');
const db      = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// Workflow statut order
const STATUTS = ['en_cours','soumis','commission','bureau','conseil','tutelle','approuve'];

// GET /api/previsionnel — view for current user's role
router.get('/', async (req, res, next) => {
  try {
    const { annee_cible } = req.query;
    const yr = +(annee_cible || new Date().getFullYear() + 1);
    const { role, userId, directionId } = req.user;

    let extraWhere = '';
    const params = [yr];

    if (role === 'responsable' || role === 'subordonne') {
      // see only own direction's articles
      params.push(directionId);
      extraWhere = `AND p.direction_id = $${params.length}`;
    }
    // commission & above: see all

    const { rows } = await db.query(
      `SELECT p.*, ab.code, ab.libelle, ab.type, ab.section, ab.chapitre,
              d.nom AS direction_nom, c.nom AS commission_nom
       FROM budget_previsionnel p
       JOIN articles_budgetaires ab ON ab.id = p.article_id
       LEFT JOIN directions d ON d.id = p.direction_id
       LEFT JOIN commissions c ON c.id = p.commission_id
       WHERE p.annee_cible = $1 ${extraWhere}
       ORDER BY ab.type, ab.code`,
      params
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// PUT /api/previsionnel/:id — update amount + note (responsable/subordonne)
router.put('/:id', requireRole('admin','responsable','subordonne'), async (req, res, next) => {
  try {
    const { montant_service, note_service } = req.body;
    const { rows } = await db.query(
      `UPDATE budget_previsionnel
       SET montant_service=$1, note_service=$2, updated_at=NOW()
       WHERE id=$3 RETURNING *`,
      [montant_service, note_service, req.params.id]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// POST /api/previsionnel/:id/submit — advance statut to next level
router.post('/:id/submit', async (req, res, next) => {
  try {
    const { role } = req.user;
    const { rows } = await db.query('SELECT * FROM budget_previsionnel WHERE id=$1', [req.params.id]);
    const p = rows[0];
    if (!p) return res.status(404).json({ error: 'Non trouvé' });

    const transitions = {
      responsable:          { from: 'en_cours',   to: 'soumis'     },
      subordonne:           { from: 'en_cours',   to: 'soumis'     },
      commission_financiere:{ from: 'soumis',     to: 'commission' },
      bureau_conseil:       { from: 'commission', to: 'bureau'     },
      conseil:              { from: 'bureau',     to: 'conseil'    },
      tutelle:              { from: 'conseil',    to: 'approuve'   },
      admin:                { from: null,          to: null         },   // admin can force any
    };

    let nextStatut;
    if (role === 'admin') {
      const idx = STATUTS.indexOf(p.statut);
      nextStatut = STATUTS[Math.min(idx + 1, STATUTS.length - 1)];
    } else {
      const t = transitions[role];
      if (!t) return res.status(403).json({ error: 'Rôle non autorisé' });
      if (p.statut !== t.from) return res.status(400).json({ error: `Statut actuel: ${p.statut}` });
      nextStatut = t.to;
    }

    // Capture amount override per level
    const field = {
      commission_financiere: 'montant_commission',
      bureau_conseil:        'montant_bureau',
      conseil:               'montant_conseil',
      tutelle:               'montant_tutelle',
    }[role];

    let extra = '';
    const params = [nextStatut, req.params.id];
    if (field && req.body.montant !== undefined) {
      extra = `, ${field}=$${params.length + 1}, montant_final=$${params.length + 1}`;
      params.push(req.body.montant);
    }

    const result = await db.query(
      `UPDATE budget_previsionnel SET statut=$1, updated_at=NOW() ${extra} WHERE id=$2 RETURNING *`,
      params
    );
    res.json(result.rows[0]);
  } catch (e) { next(e); }
});

// GET /api/previsionnel/commission — commission overview (all directions)
router.get('/commission', requireRole('admin','commission_financiere','bureau_conseil','conseil','tutelle'), async (req, res, next) => {
  try {
    const yr = +(req.query.annee_cible || new Date().getFullYear() + 1);
    const { rows } = await db.query(
      `SELECT d.nom AS direction, p.statut, COUNT(*)::int AS nb_articles,
              COALESCE(SUM(p.montant_service),0)::numeric      AS montant_service,
              COALESCE(SUM(p.montant_commission),0)::numeric   AS montant_commission,
              COALESCE(SUM(p.montant_bureau),0)::numeric       AS montant_bureau,
              COALESCE(SUM(p.montant_conseil),0)::numeric      AS montant_conseil,
              COALESCE(SUM(p.montant_tutelle),0)::numeric      AS montant_tutelle,
              COALESCE(SUM(p.montant_final),0)::numeric        AS montant_final
       FROM budget_previsionnel p
       LEFT JOIN directions d ON d.id = p.direction_id
       WHERE p.annee_cible=$1
       GROUP BY d.nom, p.statut ORDER BY d.nom, p.statut`,
      [yr]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// POST /api/previsionnel/init — initialize all articles for a target year
router.post('/init', requireRole('admin'), async (req, res, next) => {
  try {
    const { annee_cible } = req.body;
    if (!annee_cible) return res.status(400).json({ error: 'annee_cible requis' });

    const { rows: arts } = await db.query(
      'SELECT a.id, a.code, d.id AS dir_id, d.commission_id FROM articles_budgetaires a, directions d WHERE a.annee=$1 LIMIT 1000',
      [annee_cible]
    );

    // Use first direction as default; responsable must be assigned later
    const { rows: dirs } = await db.query('SELECT id, commission_id FROM directions LIMIT 1');
    const dir = dirs[0];

    let created = 0;
    for (const a of arts) {
      const exist = await db.query(
        'SELECT 1 FROM budget_previsionnel WHERE article_id=$1 AND annee_cible=$2',
        [a.id, annee_cible]
      );
      if (exist.rowCount) continue;
      await db.query(
        `INSERT INTO budget_previsionnel (article_id, annee_cible, direction_id, commission_id, montant_service, montant_final)
         VALUES ($1,$2,$3,$4,0,0)`,
        [a.id, annee_cible, dir?.id || null, dir?.commission_id || null]
      );
      created++;
    }
    res.json({ created });
  } catch (e) { next(e); }
});

module.exports = router;
