const rateLimit = require('express-rate-limit');

function assertProdSafety() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) return;
  const secret = process.env.JWT_SECRET || '';
  if (secret.length < 32) {
    console.error('FATAL: JWT_SECRET must be at least 32 chars in production.');
    process.exit(1);
  }
  if (/CHANGE_ME|dev-|secret/i.test(secret)) {
    console.error('FATAL: JWT_SECRET still contains placeholder value.');
    process.exit(1);
  }
  if (!process.env.CORS_ORIGIN) {
    console.warn('⚠ CORS_ORIGIN not set — all cross-origin requests will be rejected.');
  }
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes.' },
});

module.exports = { assertProdSafety, loginLimiter, apiLimiter };
