import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function PrepService() {
  const [rows, setRows]         = useState([]);
  const [annee, setAnnee]       = useState(new Date().getFullYear() + 1);
  const [editing, setEditing]   = useState(null);   // { id, montant_service, note_service }
  const [saving, setSaving]     = useState(false);
  const [msg, setMsg]           = useState('');

  async function load() {
    const { data } = await api.get('/previsionnel', { params: { annee_cible: annee } });
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  async function init() {
    await api.post('/previsionnel/init', { annee_cible: annee });
    await load();
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    try {
      await api.put(`/previsionnel/${editing.id}`, {
        montant_service: +editing.montant_service,
        note_service: editing.note_service,
      });
      setEditing(null);
      setMsg('Enregistré.');
      await load();
    } finally { setSaving(false); setTimeout(() => setMsg(''), 2000); }
  }

  async function submit(id) {
    await api.post(`/previsionnel/${id}/submit`, {});
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Saisie service — Budget N+1</h1>

      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année cible</label>
          <input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} />
        </div>
        <button className="btn-primary" onClick={load}>Charger</button>
        {rows.length === 0 && <button className="btn-secondary" onClick={init}>Initialiser les articles</button>}
        {msg && <span className="text-green-600 text-sm">{msg}</span>}
      </div>

      {editing && (
        <div className="card mb-4 bg-yellow-50 border border-yellow-200 space-y-3 max-w-md">
          <div className="font-semibold text-sm">Modifier montant service</div>
          <div>
            <label className="label">Montant proposé (DT)</label>
            <input className="input" value={editing.montant_service}
              onChange={(e) => setEditing({ ...editing, montant_service: e.target.value })} />
          </div>
          <div>
            <label className="label">Note justificative</label>
            <textarea className="input h-20" value={editing.note_service || ''}
              onChange={(e) => setEditing({ ...editing, note_service: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" onClick={save} disabled={saving}>Sauvegarder</button>
            <button className="btn-secondary" onClick={() => setEditing(null)}>Annuler</button>
          </div>
        </div>
      )}

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Code</th><th>Libellé</th><th>Type</th><th>Montant service</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan="6" className="text-center py-6 text-gray-400">Aucun article — cliquez "Initialiser"</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.code}</td>
                <td>{r.libelle}</td>
                <td><span className={r.type === 'recette' ? 'text-green-600' : 'text-red-600'}>{r.type}</span></td>
                <td>{fmt(r.montant_service)} DT</td>
                <td><span className={r.statut === 'en_cours' ? 'badge-emis' : 'badge-approuve'}>{r.statut}</span></td>
                <td className="space-x-2">
                  {r.statut === 'en_cours' && (
                    <>
                      <button className="text-blue-600 hover:underline text-xs"
                        onClick={() => setEditing({ id: r.id, montant_service: r.montant_service || 0, note_service: r.note_service || '' })}>
                        Modifier
                      </button>
                      <button className="text-brand-600 hover:underline text-xs" onClick={() => submit(r.id)}>
                        Soumettre
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
