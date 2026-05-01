# Security & Production Readiness

Checklist + reasoning for the three-app Municipal Platform. All three apps share the same baseline.

## What's enforced by code

| Layer | Control | Where |
|---|---|---|
| HTTP | `helmet` default headers, `x-powered-by` disabled | `server.js` |
| HTTP | `compression` | `server.js` |
| HTTP | Trust proxy = 1 (for nginx) | `server.js` |
| HTTP | CORS locked to `CORS_ORIGIN` in prod (rejects all when unset) | `server.js` |
| HTTP | Global rate limit: 300 req/min/IP on `/api/*` | `middleware/security.js` |
| Auth | Login rate limit: 10 attempts / 15 min / IP | `middleware/security.js` |
| Auth | JWT 12h expiry | routes/auth |
| Auth | Bcrypt cost factor 10 | migrate.js |
| Boot | Refuse to start in prod if `JWT_SECRET` < 32 chars or is a placeholder | `assertProdSafety()` |
| Boot | Refuse to seed default `admin123` in prod — require `ADMIN_INITIAL_PASSWORD` | each `migrate.js` |
| DB   | Parameterised queries everywhere (`pg` `$1,$2,...`) — no string concat | all routes |
| DB   | Connection pool with timeouts, optional SSL via `PG_SSL=true` | `db/index.js` |
| Uploads | Mime allowlist + 8 MB image limit (App #1, App #3) / 10 MB ADAB (App #2) | upload routes |
| Uploads | Randomised filename (no user-controlled filenames on disk) | upload routes |
| Errors | 500-class messages hidden in prod (only status code exposed) | `server.js` |
| Process | SIGTERM/SIGINT graceful shutdown | `server.js` |
| PWA (App #3) | Service worker & manifest served with `Cache-Control: no-store` | `nginx.conf.example` |

## What YOU must do before going live

### 1. Generate strong JWT secrets (one per app)
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Paste into each app's production `.env` as `JWT_SECRET=`. Must be ≥ 32 chars, must not contain `CHANGE_ME`, `dev-`, or `secret` — boot will refuse otherwise.

### 2. Set a strong admin initial password
```bash
cd server
ADMIN_INITIAL_PASSWORD='<strong password>' npm run migrate
```
In production mode the migrate script **aborts** if this env var is missing.

### 3. Change the admin password after first login
The initial password is one-shot — replace it via the admin UI (App #1 `/admin/users`, App #2 `/admin/users`).

### 4. Lock CORS to your real origin
```env
CORS_ORIGIN=https://taxes.haffouz.tn
```
When unset in prod, the server rejects every cross-origin request (fail-closed).

### 5. HTTPS only
Let's Encrypt via `certbot --nginx -d <domain>`. App #3 (PWA) **will not work** over plain HTTP — service workers refuse to register off-localhost without TLS.

### 6. Firewall
Only expose 80 / 443. Keep Node bound to `127.0.0.1`:
```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

### 7. Database user permissions
All three apps share the single `hafouz` DB. Don't connect as `postgres` superuser — create one dedicated role and point every app's `DATABASE_URL` at it:
```sql
CREATE USER hafouz_app_user WITH PASSWORD '...';
GRANT ALL PRIVILEGES ON DATABASE hafouz TO hafouz_app_user;
```
Tables are namespaced (`taxes_*`, `budget_*`, `terrain_*`, plus the shared `articles_budgetaires` owned by App #2). If stricter isolation is needed later, split per-app roles with table-level GRANTs.

### 8. Backups
One DB → one dump:
```bash
# /etc/cron.d/hafouz-backup
0 2 * * *  postgres  pg_dump hafouz | gzip > /backups/hafouz-$(date +\%F).sql.gz
```
Copy off-host. Test a restore at least once before production.

### 9. Dependency hygiene
```bash
npm audit --omit=dev         # in each server/ and client/
```
Re-run before each release. As of last audit: **0 vulnerabilities** across all apps.

### 10. Application-level gotchas

- **JWT payloads** are stored in localStorage — standard tradeoff. If a stricter threat model applies, move to httpOnly cookies + CSRF tokens. For a municipal portal this is acceptable.
- **No password reset flow** is implemented. Admin resets passwords manually via the DB or the users UI. If self-service reset is needed, add SMTP + a signed token table.
- **Audit log** is not stored. Quittances and titre statut changes are tracked, but individual login events are not. Add a `events` table if the commune requires it.
- **Photo uploads** are stored unencrypted on disk. Back up the `uploads/` directory along with the database.

## Responding to incidents

- **Brute-force attempt**: rate limiter blocks IP for 15 min; check `pm2 logs` for pattern; consider a fail2ban rule if sustained.
- **Leaked JWT_SECRET**: rotate it in the env file, `pm2 reload`. All existing tokens become invalid → all users must re-login.
- **Compromised admin**: change password, then `DELETE FROM users WHERE email = '<compromised>' RETURNING *;` after investigating access logs.

## Out of scope here

- WAF / DDoS at CDN layer — add Cloudflare/equivalent if internet-exposed.
- Code signing for the Android PWA install — the browser handles this.
- FIPS / pentesting cert — commission a third-party review before handing over to the commune.
