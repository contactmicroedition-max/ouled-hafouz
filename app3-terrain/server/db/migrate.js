const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./index');

(async () => {
  try {
    console.log('→ Applying schema...');
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await db.query(sql);

    console.log('→ Seeding admin user...');
    const isProd = process.env.NODE_ENV === 'production';
    const pwd = process.env.ADMIN_INITIAL_PASSWORD;
    if (isProd && !pwd) {
      console.error('FATAL: ADMIN_INITIAL_PASSWORD must be set when running migrate in production.');
      process.exit(1);
    }
    const hash = await bcrypt.hash(pwd || 'admin123', 10);
    await db.query(
      `INSERT INTO terrain_users (nom, prenom, email, password_hash, role, zone_assignee, actif)
       VALUES ('Admin','Terrain','admin@haffouz.tn',$1,'admin',NULL,TRUE)
       ON CONFLICT (email) DO NOTHING`,
      [hash]
    );
    if (!pwd) console.log('⚠ Default password admin123 seeded — DEV ONLY.');

    console.log('→ Seeding default barèmes...');
    const year = new Date().getFullYear();
    const baremes = [
      ['TCL', 'default',  0.800, year],
      ['OPVP','default',  1.500, year],
      ['TP',  'enseigne', 12.000, year],
      ['TP',  'vitrine',   8.000, year],
      ['TP',  'rideau',    5.000, year],
      ['TP',  'panneau',  15.000, year],
    ];
    for (const [type, clef, taux, annee] of baremes) {
      await db.query(
        `INSERT INTO terrain_baremes (type_taxe, clef, taux, annee)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (type_taxe, clef, annee) DO UPDATE SET taux = EXCLUDED.taux`,
        [type, clef, taux, annee]
      );
    }

    console.log('✅ Migration done.');
    console.log('   Login: admin@haffouz.tn / admin123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
})();
