# App #2 — Budget — Production Deployment

Independent deployment. Runs its own nginx vhost + its own PM2 process — fully separate from App #1.

## 1. Database (shared)

All three apps share `hafouz`. Run this only if not already created by another app:

```bash
sudo -u postgres psql
CREATE DATABASE hafouz;
CREATE USER hafouz_app_user WITH PASSWORD 'strong-password';
GRANT ALL PRIVILEGES ON DATABASE hafouz TO hafouz_app_user;
\q
```

## 2. Backend

```bash
cd /srv/hafouz-budget/server
cp .env.production.example .env
# edit .env: DATABASE_URL, DB_PASSWORD, JWT_SECRET, CORS_ORIGIN=https://budget.haffouz.tn

node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # JWT_SECRET

npm ci --omit=dev
npm run migrate
# optional: psql -d hafouz -f db/seed_sample.sql
```

## 3. Frontend build

```bash
cd /srv/hafouz-budget/client
npm ci
npm run build
sudo mkdir -p /var/www/hafouz-budget
sudo cp -r dist /var/www/hafouz-budget/
sudo chown -R www-data:www-data /var/www/hafouz-budget
```

## 4. PM2

```bash
cd /srv/hafouz-budget
mkdir -p logs
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd
```

Process runs as `hafouz-budget-api` — independent from App #1.

## 5. Nginx

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/hafouz-budget.conf
sudo ln -s /etc/nginx/sites-available/hafouz-budget.conf /etc/nginx/sites-enabled/
sudo certbot --nginx -d budget.haffouz.tn
sudo nginx -t && sudo systemctl reload nginx
```

## 6. Verification

- `https://budget.haffouz.tn/api/health` → `{"ok":true,"app":"budget"...}`
- `https://budget.haffouz.tn/` → public open-data home
- `pm2 status` → `hafouz-budget-api: online`

Note: the ☕🎂 startup message only prints in development mode. Production keeps the boot logs clean.

## Updating

```bash
cd /srv/hafouz-budget
git pull
(cd server && npm ci --omit=dev && npm run migrate)
(cd client && npm ci && npm run build && sudo rsync -a --delete dist/ /var/www/hafouz-budget/dist/)
pm2 reload hafouz-budget-api
```
