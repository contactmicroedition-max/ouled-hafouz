const rateLimit = require('express-rate-limit');

// Fails hard on boot if prod config is unsafe
function assertProdSafety() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) return;
  const secret = process.env.JWT_SECRET || '';
  if (secret.length < 32) {
    console.error('FATAL: JWT_SECRET must be at least 32 chars in production.');
    process.exit(1);
  }
  if (/CHANGE_ME|dev-|secret/i.test(secret)) {
    console.error('FATAL: JWT_SECRET still contains placeholder value ("CHANGE_ME"/"dev-"/"secret").');
    process.exit(1);
  }
  if (!process.env.CORS_ORIGIN) {
    console.warn('⚠ CORS_ORIGIN not set — all cross-origin requests will be rejected.');
  }
}

// Brute-force protection on /auth/login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,           // 15 min
  max: 10,                            // 10 attempts / window / IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
});

// Gentler global limiter for all /api routes
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,                // 1 min
  max: 300,                           // 300 req/min/IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes.' },
});

module.exports = { assertProdSafety, loginLimiter, apiLimiter };
