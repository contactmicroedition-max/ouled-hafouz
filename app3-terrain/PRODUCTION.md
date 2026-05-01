# App #3 — Terrain PWA — Production Deployment

Independent deployment. Runs its own nginx vhost + its own PM2 process — fully separate from App #1 and App #2.

## PWA-specific requirements

- **MUST be served over HTTPS** (except on localhost). Service workers will not register on plain HTTP.
- Service worker file (`/sw.js`) and manifest (`/manifest.webmanifest`) must NEVER be cached at the CDN level, or PWA updates won't reach installed tablets.
- Icons `public/icon-192.png` and `public/icon-512.png` must be present before `npm run build`. If missing, drop two PNGs (192×192 and 512×512) into `client/public/`.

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
cd /srv/hafouz-terrain/server
cp .env.production.example .env
# edit .env: DATABASE_URL, DB_PASSWORD, JWT_SECRET, CORS_ORIGIN=https://terrain.haffouz.tn

node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # JWT_SECRET

npm ci --omit=dev
npm run migrate                                   # schema + admin + default barèmes
# optional: psql -d hafouz -f db/seed_sample.sql
```

## 3. Frontend build

```bash
cd /srv/hafouz-terrain/client
# Drop icon-192.png & icon-512.png into public/ if not done yet
npm ci
npm run build

sudo mkdir -p /var/www/hafouz-terrain
sudo cp -r dist /var/www/hafouz-terrain/
sudo chown -R www-data:www-data /var/www/hafouz-terrain
```

## 4. PM2

```bash
cd /srv/hafouz-terrain
mkdir -p logs
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd
```

Process runs as `hafouz-terrain-api` — independent from App #1 and App #2.

## 5. Nginx

```bash
sudo cp nginx.conf.example /etc/nginx/sites-available/hafouz-terrain.conf
sudo ln -s /etc/nginx/sites-available/hafouz-terrain.conf /etc/nginx/sites-enabled/
sudo certbot --nginx -d terrain.haffouz.tn       # HTTPS is mandatory for PWA
sudo nginx -t && sudo systemctl reload nginx
```

## 6. Verification

- `https://terrain.haffouz.tn/api/health` → `{"ok":true,"app":"terrain"}`
- `https://terrain.haffouz.tn/` → login page
- In Chrome DevTools → Application → Manifest: manifest should load with no errors.
- In DevTools → Application → Service Workers: `/sw.js` should be activated.
- Install prompt should appear on Android Chrome (tap ⋮ → "Install app").

## 7. Installing on an Android tablet (agent workflow)

1. Open Chrome on the tablet, navigate to `https://terrain.haffouz.tn/`.
2. Tap menu → **Install app** (or **Add to home screen**).
3. Launch the installed app — it runs full-screen, offline-capable.
4. First login syncs the barèmes (rate table) into the tablet's IndexedDB.
5. Agent can now work offline; saisies queue up locally and auto-sync when the tablet reconnects.

## Updating

```bash
cd /srv/hafouz-terrain
git pull
(cd server && npm ci --omit=dev && npm run migrate)
(cd client && npm ci && npm run build && sudo rsync -a --delete dist/ /var/www/hafouz-terrain/dist/)
pm2 reload hafouz-terrain-api
# Installed PWAs pick up the new service worker automatically on next launch.
```
