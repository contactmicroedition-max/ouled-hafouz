import { openDB } from 'idb';

const DB_NAME = 'terrain-pwa';
const DB_VERSION = 1;

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Offline queue of locaux waiting to be synced
      if (!db.objectStoreNames.contains('locaux')) {
        const store = db.createObjectStore('locaux', { keyPath: 'client_uuid' });
        store.createIndex('sync_status', 'sync_status');
        store.createIndex('session_id', 'session_id');
      }
      // Cached barèmes
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv');
      }
    },
  });
}

// ── Locaux queue ────────────────────────────────────────────
export async function saveLocal(record) {
  const db = await getDB();
  await db.put('locaux', record);
}
export async function getAllLocaux() {
  const db = await getDB();
  return db.getAll('locaux');
}
export async function getLocauxByStatus(status) {
  const db = await getDB();
  return db.getAllFromIndex('locaux', 'sync_status', status);
}
export async function getPendingLocaux() {
  const db = await getDB();
  const all = await db.getAll('locaux');
  return all.filter((r) => r.sync_status !== 'synced');
}
export async function markSynced(client_uuid, server_id) {
  const db = await getDB();
  const rec = await db.get('locaux', client_uuid);
  if (!rec) return;
  rec.sync_status = 'synced';
  rec.server_id = server_id;
  rec.synced_at = new Date().toISOString();
  await db.put('locaux', rec);
}
export async function markError(client_uuid, err) {
  const db = await getDB();
  const rec = await db.get('locaux', client_uuid);
  if (!rec) return;
  rec.sync_status = 'error';
  rec.last_error = err;
  await db.put('locaux', rec);
}
export async function deleteLocal(client_uuid) {
  const db = await getDB();
  await db.delete('locaux', client_uuid);
}

// ── KV (baremes, misc) ──────────────────────────────────────
export async function setKV(key, value) {
  const db = await getDB();
  await db.put('kv', value, key);
}
export async function getKV(key) {
  const db = await getDB();
  return db.get('kv', key);
}
