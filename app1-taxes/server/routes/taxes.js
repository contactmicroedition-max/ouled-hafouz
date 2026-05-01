// Mounts TCL, OPVP, TP, CONM, Locations, and barème endpoints.
const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

async function getBareme(type, clef, annee) {
  const { rows } = await db.query(
    'SELECT taux FROM taxes_baremes WHERE type_taxe=$1 AND clef=$2 AND annee=$3',
    [type, clef, annee]
  );
  return rows[0] ? parseFloat(rows[0].taux) : 0;
}

// ---------- TCL ----------
router.get('/locals/:id/tcl', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM tcl WHERE local_id=$1 ORDER BY annee DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/locals/:id/tcl', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const { superficie_m2, annee, taux_reference } = req.body;
    const taux = taux_reference ?? (await getBareme('TCL', 'default', annee));
    const montant = +(superficie_m2 * taux).toFixed(3);
    const { rows } = await db.query(
      `INSERT INTO tcl (local_id, superficie_m2, taux_reference, montant_annuel, annee)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (local_id, annee) DO UPDATE SET
         superficie_m2=EXCLUDED.superficie_m2,
         taux_reference=EXCLUDED.taux_reference,
         montant_annuel=EXCLUDED.montant_annuel,
         date_maj=NOW()
       RETURNING *`,
      [req.params.id, superficie_m2, taux, montant, annee]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// ---------- OPVP ----------
router.get('/locals/:id/opvp', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM opvp WHERE local_id=$1 ORDER BY annee DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/locals/:id/opvp', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const { longueur_m, largeur_m, nb_jours = 365, annee, taux_reference } = req.body;
    const taux = taux_reference ?? (await getBareme('OPVP', 'default', annee));
    const surface = (longueur_m || 0) * (largeur_m || 0);
    const montant = +(surface * taux * (nb_jours / 365)).toFixed(3);
    const { rows } = await db.query(
      `INSERT INTO opvp (local_id, longueur_m, largeur_m, taux_reference, montant_annuel, nb_jours, annee)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (local_id, annee) DO UPDATE SET
         longueur_m=EXCLUDED.longueur_m,
         largeur_m=EXCLUDED.largeur_m,
         taux_reference=EXCLUDED.taux_reference,
         montant_annuel=EXCLUDED.montant_annuel,
         nb_jours=EXCLUDED.nb_jours,
         date_maj=NOW()
       RETURNING *`,
      [req.params.id, longueur_m, largeur_m, taux, montant, nb_jours, annee]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// ---------- TP ----------
router.get('/locals/:id/tp', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM tp WHERE local_id=$1 ORDER BY annee DESC, id DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/locals/:id/tp', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const { type_enseigne, longueur_m, largeur_m, annee, taux_reference } = req.body;
    const taux = taux_reference ?? (await getBareme('TP', type_enseigne, annee));
    const surface = (longueur_m || 0) * (largeur_m || 0);
    const montant = +(surface * taux).toFixed(3);
    const { rows } = await db.query(
      `INSERT INTO tp (local_id, type_enseigne, longueur_m, largeur_m, taux_reference, montant_annuel, annee)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.params.id, type_enseigne, longueur_m, largeur_m, taux, montant, annee]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

router.delete('/tp/:id', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    await db.query('DELETE FROM tp WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---------- CONM ----------
router.get('/locals/:id/conm', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM conm WHERE local_id=$1 ORDER BY annee DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/locals/:id/conm', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const { frequence_semaine, montant_mensuel, date_debut, date_fin, annee } = req.body;
    const montant_annuel = +(Number(montant_mensuel) * 12).toFixed(3);
    const { rows } = await db.query(
      `INSERT INTO conm (local_id, frequence_semaine, montant_mensuel, montant_annuel, date_debut, date_fin, annee)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [req.params.id, frequence_semaine, montant_mensuel, montant_annuel, date_debut, date_fin, annee]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// ---------- Locations ----------
router.get('/locals/:id/location', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM locations WHERE local_id=$1 ORDER BY annee DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/locals/:id/location', requireRole('admin', 'agent_saisie'), async (req, res, next) => {
  try {
    const { loyer_mensuel, date_debut, date_fin, annee } = req.body;
    const loyer_annuel = +(Number(loyer_mensuel) * 12).toFixed(3);
    const { rows } = await db.query(
      `INSERT INTO locations (local_id, loyer_mensuel, loyer_annuel, date_debut, date_fin, annee)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.params.id, loyer_mensuel, loyer_annuel, date_debut, date_fin, annee]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// ---------- Barème ----------
router.get('/tcl/bareme', async (_req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM taxes_baremes ORDER BY annee DESC, type_taxe, clef');
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/bareme', requireRole('admin'), async (req, res, next) => {
  try {
    const { type_taxe, clef, taux, annee } = req.body;
    const { rows } = await db.query(
      `INSERT INTO taxes_baremes (type_taxe, clef, taux, annee) VALUES ($1,$2,$3,$4)
       ON CONFLICT (type_taxe, clef, annee) DO UPDATE SET taux=EXCLUDED.taux RETURNING *`,
      [type_taxe, clef, taux, annee]
    );
    res.json(rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
