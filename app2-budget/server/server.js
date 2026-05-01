require('dotenv').config();
const express = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const compression = require('compression');
const path        = require('path');
const { assertProdSafety, loginLimiter, apiLimiter } = require('./middleware/security');

assertProdSafety();

const app = express();

const isProd = process.env.NODE_ENV === 'production';
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(compression());

app.use(cors({
  origin: isProd ? (allowedOrigins.length ? allowedOrigins : false) : true,
  credentials: true,
}));

app.use(express.json({ limit: '20mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Health ───────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ ok: true, app: 'budget', coffee: '☕ brewing...', cake: '🎂 on the way' })
);

// ─── Rate limiting ────────────────────────────────────────────────────────
app.use('/api', apiLimiter);
app.use('/api/auth/login', loginLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────
app.use('/api/public',       require('./routes/public'));
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/articles',     require('./routes/articles'));
app.use('/api/entries',      require('./routes/entries'));
app.use('/api/users',        require('./routes/users'));
app.use('/api/previsionnel', require('./routes/previsionnel'));
app.use('/api/admin',        require('./routes/admin'));
app.use('/api/export',       require('./routes/exportPdf'));

app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Not found' });
  }
  next();
});

// ─── Global error handler ─────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: isProd && status === 500 ? 'Erreur serveur' : (err.message || 'Erreur serveur'),
  });
});

const PORT = process.env.PORT || 3002;
const server = app.listen(PORT, () => {
  console.log('');
  console.log('  ☕  App #2 — Budget [' + (process.env.NODE_ENV || 'development') + '] — port :' + PORT);
  if (!isProd) {
    console.log('  🎂  Votre café et votre gâteau seront prêts dans 3 min.');
  }
  console.log('');
});

const shutdown = (sig) => {
  console.log(`${sig} received, closing...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
