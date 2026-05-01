const express = require('express');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const db = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

const fmt = (n) => (Number(n) || 0).toFixed(3);

function pageHeader(doc, title, year) {
  doc.fontSize(14).font('Helvetica-Bold').text('Commune de Ouled Haffouz', { align: 'center' });
  doc.fontSize(10).font('Helvetica').text('Gouvernorat de Sidi Bouzid', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(13).font('Helvetica-Bold').text(title + ' — ' + year, { align: 'center', underline: true });
  doc.moveDown();
  doc.font('Helvetica').fontSize(9);
}

// GET /api/export/budget-previsionnel?annee_cible=2026
router.get('/budget-previsionnel', async (req, res, next) => {
  try {
    const yr = +(req.query.annee_cible || new Date().getFullYear() + 1);
    const { rows } = await db.query(
      `SELECT ab.code, ab.libelle, ab.type, ab.section, ab.chapitre,
              p.montant_service, p.montant_commission, p.montant_bureau,
              p.montant_conseil, p.montant_tutelle, p.montant_final, p.statut
       FROM budget_previsionnel p
       JOIN articles_budgetaires ab ON ab.id = p.article_id
       WHERE p.annee_cible = $1
       ORDER BY ab.type DESC, ab.section, ab.code`,
      [yr]
    );

    const doc = new PDFDocument({ margin: 35, size: 'A4', layout: 'landscape' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=budget_previsionnel_${yr}.pdf`);
    doc.pipe(res);

    pageHeader(doc, 'Budget prévisionnel N+1', yr);

    let section = '';
    let totalR = 0, totalD = 0;

    for (const r of rows) {
      if (r.section !== section) {
        section = r.section;
        doc.moveDown(0.3).font('Helvetica-Bold').text(`— ${section} —`).font('Helvetica');
      }
      const montant = parseFloat(r.montant_final) || 0;
      if (r.type === 'recette') totalR += montant;
      else totalD += montant;

      doc.text(
        `${r.code.padEnd(10)} ${r.libelle.slice(0, 45).padEnd(46)} ${fmt(montant)} DT`
      );
    }

    doc.moveDown().font('Helvetica-Bold');
    doc.text(`Total recettes  : ${fmt(totalR)} DT`);
    doc.text(`Total dépenses  : ${fmt(totalD)} DT`);
    doc.text(`Solde            : ${fmt(totalR - totalD)} DT`);
    doc.moveDown(2).fontSize(8).font('Helvetica').text(`Document généré le ${new Date().toLocaleDateString('fr-FR')} — nomenclature N°52 Jan 2020`, { align: 'right' });

    doc.end();
  } catch (e) { next(e); }
});

// GET /api/export/budget-excel?annee_cible=2026
router.get('/budget-excel', async (req, res, next) => {
  try {
    const yr = +(req.query.annee_cible || new Date().getFullYear() + 1);
    const { rows } = await db.query(
      `SELECT ab.code, ab.libelle, ab.type, ab.section, ab.chapitre,
              p.montant_service, p.montant_commission, p.montant_bureau,
              p.montant_conseil, p.montant_final, p.statut
       FROM budget_previsionnel p
       JOIN articles_budgetaires ab ON ab.id = p.article_id
       WHERE p.annee_cible = $1
       ORDER BY ab.type DESC, ab.section, ab.code`,
      [yr]
    );

    const wb = new ExcelJS.Workbook();
    wb.creator = 'Commune de Ouled Haffouz';
    const ws = wb.addWorksheet(`Budget ${yr}`);

    ws.columns = [
      { header: 'Code',       key: 'code',       width: 14 },
      { header: 'Libellé',    key: 'libelle',     width: 50 },
      { header: 'Type',       key: 'type',        width: 12 },
      { header: 'Section',    key: 'section',     width: 22 },
      { header: 'Service',    key: 'service',     width: 16 },
      { header: 'Commission', key: 'commission',  width: 16 },
      { header: 'Bureau',     key: 'bureau',      width: 16 },
      { header: 'Final',      key: 'final',       width: 16 },
      { header: 'Statut',     key: 'statut',      width: 14 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    rows.forEach((r) => {
      const row = ws.addRow({
        code: r.code, libelle: r.libelle, type: r.type, section: r.section,
        service:    +r.montant_service    || 0,
        commission: +r.montant_commission || 0,
        bureau:     +r.montant_bureau     || 0,
        final:      +r.montant_final      || 0,
        statut: r.statut,
      });
      if (r.type === 'recette') row.getCell('type').font = { color: { argb: 'FF22863A' } };
      else row.getCell('type').font = { color: { argb: 'FFCB2431' } };
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=budget_previsionnel_${yr}.xlsx`);
    await wb.xlsx.write(res);
    res.end();
  } catch (e) { next(e); }
});

module.exports = router;
