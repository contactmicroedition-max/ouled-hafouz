import api from '../api/client';
import { getPendingLocaux, markSynced, markError, setKV, getKV } from './db';

// ── Baremes cache ────────────────────────────────────────────
export async function refreshBaremes() {
  try {
    const { data } = await api.get('/baremes');
    await setKV('baremes', data);
    return data;
  } catch {
    return null;
  }
}

export async function getCachedBaremes() {
  return (await getKV('baremes')) || { baremes: {} };
}

// ── Sync pending locaux ──────────────────────────────────────
export async function syncPending(onProgress) {
  const pending = await getPendingLocaux();
  if (!pending.length) return { synced: 0, errors: 0, total: 0 };
  if (!navigator.onLine) return { synced: 0, errors: 0, total: pending.length, offline: true };

  // send in a single bulk call
  let synced = 0, errors = 0;
  try {
    const { data } = await api.post('/locaux/sync', { items: pending });
    const ids = data.ids || {};
    for (const rec of pending) {
      if (ids[rec.client_uuid] !== undefined) {
        await markSynced(rec.client_uuid, ids[rec.client_uuid]);
        synced += 1;
      } else {
        const errItem = (data.errors || []).find((e) => e.client_uuid === rec.client_uuid);
        await markError(rec.client_uuid, errItem?.error || 'Erreur inconnue');
        errors += 1;
      }
      onProgress?.({ synced, errors, total: pending.length });
    }
  } catch (e) {
    // network / server error — mark all as error so UI reflects it
    for (const rec of pending) {
      await markError(rec.client_uuid, e.message || 'Erreur réseau');
      errors += 1;
    }
  }
  return { synced, errors, total: pending.length };
}

// Auto-sync when we come back online
export function initAutoSync() {
  window.addEventListener('online', () => syncPending());
}
