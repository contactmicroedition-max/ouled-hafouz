const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./index');

async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await db.query(sql);
  console.log('Schema applied.');

  const { rows } = await db.query('SELECT COUNT(*)::int AS c FROM taxes_users');
  if (rows[0].c === 0) {
    const isProd = process.env.NODE_ENV === 'production';
    const pwd = process.env.ADMIN_INITIAL_PASSWORD;
    if (isProd && !pwd) {
      console.error('FATAL: ADMIN_INITIAL_PASSWORD must be set when running migrate in production.');
      console.error('Run: ADMIN_INITIAL_PASSWORD=<strong password> npm run migrate');
      process.exit(1);
    }
    const password = pwd || 'admin123';
    const hash = await bcrypt.hash(password, 10);
    await db.query(
      `INSERT INTO taxes_users (nom, prenom, email, password_hash, role)
       VALUES ('Admin', 'Commune', 'admin@haffouz.tn', $1, 'admin')`,
      [hash]
    );
    if (pwd) {
      console.log('Seeded admin with ADMIN_INITIAL_PASSWORD.');
    } else {
      console.log('⚠ Seeded default admin (admin@haffouz.tn / admin123) — DEV ONLY. Change before deploying.');
    }
  }

  const { rows: b } = await db.query('SELECT COUNT(*)::int AS c FROM taxes_baremes');
  if (b[0].c === 0) {
    const year = new Date().getFullYear();
    const seeds = [
      ['TCL', 'default', 0.6, year],
      ['OPVP', 'default', 2.0, year],
      ['TP', 'enseigne', 15.0, year],
      ['TP', 'vitrine', 10.0, year],
      ['TP', 'rideau', 8.0, year],
      ['TP', 'panneau', 20.0, year],
    ];
    for (const s of seeds) {
      await db.query(
        'INSERT INTO taxes_baremes (type_taxe, clef, taux, annee) VALUES ($1,$2,$3,$4)',
        s
      );
    }
    console.log('Seeded default barèmes.');
  }
  process.exit(0);
}

migrate().catch((e) => {
  console.error(e);
  process.exit(1);
});
