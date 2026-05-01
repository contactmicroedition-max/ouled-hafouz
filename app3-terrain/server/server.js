require('dotenv').config();
const express     = require('express');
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

app.use(express.json({ limit: '15mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'terrain' }));

app.use('/api', apiLimiter);
app.use('/api/terrain/auth/login', loginLimiter);
app.use('/api/terrain/auth',       require('./routes/auth'));
app.use('/api/terrain/baremes',    require('./routes/baremes'));
app.use('/api/terrain/sessions',   require('./routes/sessions'));
app.use('/api/terrain/locaux',     require('./routes/locaux'));
app.use('/api/terrain/supervisor', require('./routes/supervisor'));

app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Not found' });
  }
  next();
});

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: isProd && status === 500 ? 'Erreur serveur' : (err.message || 'Erreur serveur'),
  });
});

const PORT = process.env.PORT || 3003;
const server = app.listen(PORT, () => {
  console.log(`App #3 Terrain PWA [${process.env.NODE_ENV || 'development'}] on :${PORT}`);
});

const shutdown = (sig) => {
  console.log(`${sig} received, closing...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
