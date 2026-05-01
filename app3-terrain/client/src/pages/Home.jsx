import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getAllLocaux, getPendingLocaux } from '../lib/db';
import { syncPending, refreshBaremes } from '../lib/sync';

export default function Home() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [stats, setStats]       = useState({ total: 0, pending: 0, todaySynced: 0 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg]   = useState('');

  async function refresh() {
    // local counts
    const all = await getAllLocaux();
    const pending = await getPendingLocaux();
    const today = new Date().toISOString().slice(0, 10);
    const todaySynced = all.filter((r) => r.sync_status === 'synced' && (r.created_at || '').slice(0, 10) === today).length;
    setStats({ total: all.length, pending: pending.length, todaySynced });

    // sessions (online only)
    try {
      const { data } = await api.get('/sessions');
      setSessions(data.filter((s) => s.statut === 'en_cours').slice(0, 5));
    } catch {}
  }

  useEffect(() => { refresh(); refreshBaremes(); }, []);

  async function doSync() {
    setBusy(true);
    setMsg('');
    const r = await syncPending();
    setMsg(r.offline ? 'Hors ligne — réessayez plus tard' : `Synchronisé: ${r.synced} • Erreurs: ${r.errors}`);
    await refresh();
    setBusy(false);
  }

  async function startSession() {
    const libelle = prompt('Libellé de la tournée :', `Tournée ${new Date().toLocaleDateString('fr-FR')}`);
    if (!libelle) return;
    const zone = user?.zone || prompt('Zone :') || null;
    try {
      const { data } = await api.post('/sessions', { libelle, zone });
      localStorage.setItem('terrain_active_session', JSON.stringify(data));
      window.location.href = '/census/new';
    } catch (e) {
      alert('Impossible de créer la session (hors ligne ?). Reconnectez-vous en ligne.');
    }
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="text-xs text-gray-500">Bienvenue</div>
        <div className="text-lg font-semibold">{user?.prenom} {user?.nom}</div>
        {user?.zone && <div className="text-sm text-gray-600">Zone assignée : <strong>{user.zone}</strong></div>}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="card text-center p-3">
          <div className="text-2xl font-bold text-brand-600">{stats.total}</div>
          <div className="text-xs text-gray-500">Total saisies</div>
        </div>
        <div className="card text-center p-3">
          <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          <div className="text-xs text-gray-500">En attente</div>
        </div>
        <div className="card text-center p-3">
          <div className="text-2xl font-bold text-green-600">{stats.todaySynced}</div>
          <div className="text-xs text-gray-500">Sync aujourd'hui</div>
        </div>
      </div>

      <button className="btn-primary btn-lg w-full" onClick={startSession}>
        ➕ Nouvelle tournée de recensement
      </button>

      <button className="btn-ghost w-full" onClick={doSync} disabled={busy || stats.pending === 0}>
        {busy ? 'Synchronisation...' : `↻ Synchroniser (${stats.pending} en attente)`}
      </button>
      {msg && <div className="text-sm text-center text-gray-600">{msg}</div>}

      {sessions.length > 0 && (
        <div className="card">
          <div className="font-semibold mb-2">Tournées en cours</div>
          <ul className="divide-y">
            {sessions.map((s) => (
              <li key={s.id} className="py-2 flex justify-between items-center">
                <div>
                  <div className="font-medium text-sm">{s.libelle || `Tournée #${s.id}`}</div>
                  <div className="text-xs text-gray-500">{s.zone} • {s.nb_locaux} locaux</div>
                </div>
                <Link to="/census/new" state={{ session: s }} className="text-brand-600 text-sm font-semibold">
                  Continuer →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
