const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./index');

async function migrate() {
  console.log('Applying schema...');
  await db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  console.log('Schema OK.');

  // Seed commune_info
  const { rows: ci } = await db.query('SELECT COUNT(*)::int AS c FROM commune_info');
  if (ci[0].c === 0) {
    await db.query(`INSERT INTO commune_info (nom, gouvernorat, population, email, telephone)
                    VALUES ('Commune de Ouled Haffouz','Sidi Bouzid',12000,'contact@haffouz.tn','+216 76 000 000')`);
    console.log('Seeded commune_info.');
  }

  // Seed admin user
  const { rows: u } = await db.query("SELECT COUNT(*)::int AS c FROM budget_users WHERE role='admin'");
  if (u[0].c === 0) {
    const isProd = process.env.NODE_ENV === 'production';
    const pwd = process.env.ADMIN_INITIAL_PASSWORD;
    if (isProd && !pwd) {
      console.error('FATAL: ADMIN_INITIAL_PASSWORD must be set when running migrate in production.');
      process.exit(1);
    }
    const hash = await bcrypt.hash(pwd || 'admin123', 10);
    await db.query(
      `INSERT INTO budget_users (nom, prenom, email, password_hash, role)
       VALUES ('Admin','Commune','admin@haffouz.tn',$1,'admin')`,
      [hash]
    );
    console.log(pwd
      ? 'Seeded admin with ADMIN_INITIAL_PASSWORD.'
      : '⚠ Seeded default admin (admin@haffouz.tn / admin123) — DEV ONLY.');
  }

  // Seed commissions & directions
  const { rows: co } = await db.query('SELECT COUNT(*)::int AS c FROM commissions');
  if (co[0].c === 0) {
    await db.query(`INSERT INTO commissions (nom) VALUES
      ('Commission des finances'),
      ('Commission des affaires sociales'),
      ('Commission des travaux')`);
    const { rows: dirs } = await db.query('SELECT id FROM commissions ORDER BY id');
    await db.query(`INSERT INTO directions (nom, commission_id) VALUES
      ('Direction des finances', ${dirs[0].id}),
      ('Direction des affaires sociales', ${dirs[1].id}),
      ('Direction technique', ${dirs[2].id}),
      ('Direction administrative', ${dirs[0].id})`);
    console.log('Seeded commissions & directions.');
  }

  // Seed base articles for current year and N+1
  const year = new Date().getFullYear();
  const { rows: art } = await db.query('SELECT COUNT(*)::int AS c FROM articles_budgetaires');
  if (art[0].c === 0) {
    const articles = [
      // RECETTES
      ['11-111','TCL — Taxe sur établissements commerciaux','recette','Fonctionnement','Recettes fiscales','Taxes locales'],
      ['11-112','OPVP — Occupation voie publique','recette','Fonctionnement','Recettes fiscales','Taxes locales'],
      ['11-113','TP — Taxe publicitaire','recette','Fonctionnement','Recettes fiscales','Taxes locales'],
      ['11-114','CONM — Ordures non ménagères','recette','Fonctionnement','Recettes fiscales','Taxes locales'],
      ['11-115','Droits de marchés','recette','Fonctionnement','Recettes fiscales','Taxes locales'],
      ['12-210','Subventions de l\'État','recette','Fonctionnement','Recettes de transfert','Subventions'],
      ['13-210','Loyers locaux municipaux','recette','Fonctionnement','Recettes domaniales','Locations'],
      ['13-211','Redevances diverses','recette','Fonctionnement','Recettes domaniales','Redevances'],
      ['21-100','Dotations d\'équipement','recette','Investissement','Dotations','Capital'],
      ['22-100','Emprunts','recette','Investissement','Financement','Emprunt'],
      // DEPENSES
      ['30-100','Traitements et salaires','depense','Fonctionnement','Charges de personnel','Salaires'],
      ['30-200','Charges sociales','depense','Fonctionnement','Charges de personnel','Charges sociales'],
      ['31-100','Achats fournitures bureau','depense','Fonctionnement','Achats','Fournitures'],
      ['31-200','Carburant et lubrifiants','depense','Fonctionnement','Achats','Énergie'],
      ['31-300','Eau et électricité','depense','Fonctionnement','Achats','Énergie'],
      ['32-100','Entretien bâtiments','depense','Fonctionnement','Services','Maintenance'],
      ['32-200','Entretien véhicules','depense','Fonctionnement','Services','Maintenance'],
      ['33-100','Études et honoraires','depense','Fonctionnement','Services','Prestataires'],
      ['40-100','Voirie — travaux neufs','depense','Investissement','Infrastructure','Travaux'],
      ['40-200','Bâtiments communaux','depense','Investissement','Infrastructure','Construction'],
      ['40-300','Espaces verts','depense','Investissement','Infrastructure','Espaces verts'],
      ['41-100','Acquisition véhicules','depense','Investissement','Équipements','Mobilier & matériel'],
      ['41-200','Matériel informatique','depense','Investissement','Équipements','Informatique'],
    ];
    for (const yr of [year - 1, year, year + 1]) {
      for (const [code, libelle, type, section, chapitre, article] of articles) {
        await db.query(
          `INSERT INTO articles_budgetaires (code, libelle, type, annee, section, chapitre, article)
           VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (code,annee) DO NOTHING`,
          [code, libelle, type, yr, section, chapitre, article]
        );
      }
    }
    console.log('Seeded articles budgétaires.');
  }

  process.exit(0);
}

migrate().catch((e) => { console.error(e); process.exit(1); });
