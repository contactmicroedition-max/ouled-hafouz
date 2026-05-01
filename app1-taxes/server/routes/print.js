const express = require('express');
const PDFDocument = require('pdfkit');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

function header(doc, title) {
  doc.fontSize(16).text('Commune de Ouled Haffouz', { align: 'center' });
  doc.fontSize(10).text('Gouvernorat de Sidi Bouzid', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(14).text(title, { align: 'center', underline: true });
  doc.moveDown();
}

function fmt(n) {
  return (Number(n) || 0).toFixed(3) + ' DT';
}

// Avis d'imposition for a single local
router.get('/avis/:local_id', async (req, res, next) => {
  try {
    const id = req.params.local_id;
    const local = await db.query('SELECT * FROM locals WHERE id=$1', [id]);
    if (!local.rows[0]) return res.status(404).json({ error: 'Not found' });
    const titres = await db.query(
      'SELECT * FROM titres_perception WHERE local_id=$1 AND statut != $2 ORDER BY annee DESC, type_taxe',
      [id, 'annule']
    );
    const l = local.rows[0];

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=avis_${id}.pdf`);
    doc.pipe(res);

    header(doc, "Avis d'imposition");
    doc.fontSize(11);
    doc.text(`Local: ${l.nom_commercial || '-'}`);
    doc.text(`Gérant: ${l.nom_gerant || ''} ${l.prenom_gerant || ''}`);
    doc.text(`Adresse: ${l.adresse || '-'}`);
    doc.text(`Matricule fiscal: ${l.matricule_fiscal || '-'}`);
    doc.moveDown();

    doc.text('Détails des taxes dues:', { underline: true });
    let total = 0;
    titres.rows.forEach((t) => {
      doc.text(`${t.annee} — ${t.type_taxe}: ${fmt(t.montant_total)}  (statut: ${t.statut})`);
      if (t.statut !== 'paye') total += parseFloat(t.montant_total);
    });
    doc.moveDown();
    doc.fontSize(13).text(`TOTAL DÛ: ${fmt(total)}`, { align: 'right' });
    doc.moveDown(2);
    doc.fontSize(9).text('Cachet et signature de la commune', { align: 'right' });

    doc.end();
  } catch (e) { next(e); }
});

// Quittance PDF
router.get('/quittance/:id', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT q.*, t.type_taxe, t.annee, l.nom_commercial, l.nom_gerant, l.adresse, l.matricule_fiscal,
              u.nom AS agent_nom, u.prenom AS agent_prenom
       FROM quittances q
       JOIN titres_perception t ON t.id=q.titre_id
       LEFT JOIN locals l ON l.id=t.local_id
       LEFT JOIN taxes_users u ON u.id=q.encaisse_par
       WHERE q.id=$1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    const q = rows[0];

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=quittance_${q.numero_quittance}.pdf`);
    doc.pipe(res);

    header(doc, 'Quittance de paiement');
    doc.fontSize(11);
    doc.text(`N°: ${q.numero_quittance}`);
    doc.text(`Date: ${new Date(q.date_paiement).toLocaleString('fr-FR')}`);
    doc.moveDown();
    doc.text(`Local: ${q.nom_commercial || '-'}`);
    doc.text(`Gérant: ${q.nom_gerant || '-'}`);
    doc.text(`Adresse: ${q.adresse || '-'}`);
    doc.text(`Matricule fiscal: ${q.matricule_fiscal || '-'}`);
    doc.moveDown();
    doc.text(`Type de taxe: ${q.type_taxe} (${q.annee})`);
    doc.text(`Mode de paiement: ${q.mode_paiement || '-'}`);
    if (q.reference_cheque) doc.text(`Référence: ${q.reference_cheque}`);
    doc.moveDown();
    doc.fontSize(14).text(`Montant payé: ${fmt(q.montant_paye)}`, { align: 'right' });
    doc.moveDown(2);
    doc.fontSize(10).text(`Agent: ${q.agent_prenom || ''} ${q.agent_nom || ''}`);

    doc.end();
  } catch (e) { next(e); }
});

// Rôle de suivi — all locals with taxes & status for a year
router.get('/role-suivi', async (req, res, next) => {
  try {
    const year = +(req.query.annee || new Date().getFullYear());
    const { rows } = await db.query(
      `SELECT l.id, l.nom_commercial, l.nom_gerant, t.type_taxe, t.montant_total, t.statut
       FROM locals l
       LEFT JOIN titres_perception t ON t.local_id=l.id AND t.annee=$1
       WHERE l.actif=TRUE
       ORDER BY l.id, t.type_taxe`,
      [year]
    );

    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=role_suivi_${year}.pdf`);
    doc.pipe(res);

    header(doc, `Rôle de suivi — ${year}`);
    doc.fontSize(9);
    doc.text('ID  |  Local  |  Gérant  |  Taxe  |  Montant  |  Statut');
    doc.moveDown(0.2);
    rows.forEach((r) => {
      doc.text(
        `${r.id}  |  ${(r.nom_commercial || '').slice(0, 25)}  |  ${(r.nom_gerant || '').slice(0, 20)}  |  ${r.type_taxe || '-'}  |  ${fmt(r.montant_total)}  |  ${r.statut || '-'}`
      );
    });
    doc.end();
  } catch (e) { next(e); }
});

router.get('/role-complementaire', async (req, res, next) => {
  try {
    const year = +(req.query.annee || new Date().getFullYear());
    const { rows } = await db.query(
      `SELECT l.nom_commercial, t.type_taxe, t.montant_total, t.date_emission
       FROM titres_perception t JOIN locals l ON l.id=t.local_id
       WHERE t.annee=$1 AND t.date_emission > NOW() - INTERVAL '90 days'
       ORDER BY t.date_emission DESC`,
      [year]
    );

    const doc = new PDFDocument({ margin: 30 });
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);
    header(doc, `Rôle complémentaire — ${year}`);
    doc.fontSize(10);
    rows.forEach((r) => {
      doc.text(`${r.nom_commercial || '-'} — ${r.type_taxe}: ${fmt(r.montant_total)}`);
    });
    doc.end();
  } catch (e) { next(e); }
});

module.exports = router;
