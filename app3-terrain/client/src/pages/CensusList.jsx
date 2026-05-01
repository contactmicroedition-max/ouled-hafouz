import { useEffect, useState } from 'react';
import { getAllLocaux, deleteLocal } from '../lib/db';
import { syncPending } from '../lib/sync';
import SyncBadge from '../components/SyncBadge';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function CensusList() {
  const [items, setItems] = useState([]);
  const [busy, setBusy]   = useState(false);

  async function refresh() {
    const all = await getAllLocaux();
    all.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
    setItems(all);
  }

  useEffect(() => { refresh(); }, []);

  async function doSync() {
    setBusy(true);
    await syncPending();
    await refresh();
    setBusy(false);
  }

  async function remove(uuid) {
    if (!confirm('Supprimer cette saisie de la file locale ?')) return;
    await deleteLocal(uuid);
    refresh();
  }

  const pending = items.filter((r) => r.sync_status !== 'synced').length;

  return (
    <div className="space-y-3">
      <div className="card flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">Mes saisies</div>
          <div className="text-xs text-gray-500">{items.length} total • {pending} en attente</div>
        </div>
        <button className="btn-ghost text-sm" onClick={doSync} disabled={busy || pending === 0}>
          {busy ? '...' : '↻ Sync'}
        </button>
      </div>

      {items.length === 0 && (
        <div className="card text-center text-gray-500 py-8">
          Aucune saisie pour le moment.
        </div>
      )}

      {items.map((r) => (
        <div key={r.client_uuid} className="card">
          <div className="flex items-start gap-3">
            {r.photo_url ? (
              <img src={r.photo_url} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-2xl flex-shrink-0">📷</div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start gap-2">
                <div className="font-semibold truncate">{r.nom_commercial || '(sans nom)'}</div>
                <SyncBadge status={r.sync_status} />
              </div>
              <div className="text-xs text-gray-500 truncate">{r.activite} • {r.zone}</div>
              <div className="text-sm font-mono text-brand-700 mt-1">
                {fmt((r.montant_tcl_estime||0) + (r.montant_opvp_estime||0) + (r.montant_tp_estime||0))} DT
              </div>
              {r.last_error && (
                <div className="text-xs text-red-600 mt-1">⚠ {r.last_error}</div>
              )}
            </div>
          </div>
          {r.sync_status !== 'synced' && (
            <button onClick={() => remove(r.client_uuid)}
                    className="text-xs text-red-500 mt-2">
              Supprimer
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
