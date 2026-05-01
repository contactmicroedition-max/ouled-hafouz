# App #1 — Taxes — Production Deployment

Standalone deployment for App #1. App #2 runs on its own server block / PM2 process — the two are fully independent.

## 1. Server prerequisites

```bash
sudo apt update && sudo apt install -y nginx postgresql
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

## 2. Database (shared)

All three apps share one DB (`hafouz`). Only do this once — it's already been created if App #2 or App #3 was deployed first:

```bash
sudo -u postgres psql
CREATE DATABASE hafouz;
CREATE USER hafouz_app_user WITH PASSWORD 'strong-password';
GRANT ALL PRIVILEGES ON DATABASE hafouz TO hafouz_app_user;
\q
```

Tables are namespaced (`taxes_*`) so all three apps coexist safely.

## 3. Backend

```bash
cd /srv/hafouz-taxes/server
cp .env.production.example .env
# edit .env — set DATABASE_URL, DB_PASSWORD, JWT_SECRET, CORS_ORIGIN

# generate a strong JWT_SECRET:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

npm ci --omit=dev
npm run migrate                # schema + admin seed
# optional: psql -d hafouz -f db/seed_sample.sql
```

## 4. Frontend build

```bash
cd /srv/hafouz-taxes/client
npm ci
npm run build
sudo mkdir -p /var/www/hafouz-taxes
sudo cp -r dist /var/www/hafouz-taxes/
sudo chown -R www-data:www-data /var/www/hafouz-taxes
```

## 5. PM2

```bash
cd /srv/hafouz-taxes
mkdir -p logs
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd             # run the printed command
```

App #1 API now runs as `hafouz-taxes-api` — independently from App #2.

## 6. Nginx

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/hafouz-taxes.conf
sudo ln -s /etc/nginx/sites-available/hafouz-taxes.conf /etc/nginx/sites-enabled/
sudo certbot --nginx -d taxes.haffouz.tn
sudo nginx -t && sudo systemctl reload nginx
```

## 7. Firewall

```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
# Node (:3001) stays bound to 127.0.0.1 — never exposed directly.
```

## 8. Verification

- `https://taxes.haffouz.tn/api/health` → `{"ok":true,"app":"taxes"}`
- `https://taxes.haffouz.tn/` → login page
- `pm2 status` → `hafouz-taxes-api: online`
- `pm2 logs hafouz-taxes-api`

## Updating

```bash
cd /srv/hafouz-taxes
git pull                               # or rsync the new build
(cd server && npm ci --omit=dev && npm run migrate)
(cd client && npm ci && npm run build && sudo rsync -a --delete dist/ /var/www/hafouz-taxes/dist/)
pm2 reload hafouz-taxes-api
```
