import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function PrepBureau() {
  const [rows, setRows]     = useState([]);
  const [annee, setAnnee]   = useState(new Date().getFullYear() + 1);
  const [overrides, setOv]  = useState({});

  async function load() {
    const { data } = await api.get('/previsionnel', { params: { annee_cible: annee } });
    setRows(data.filter((r) => r.statut === 'commission'));
  }
  useEffect(() => { load(); }, []);

  async function approve(id) {
    await api.post(`/previsionnel/${id}/submit`,
      overrides[id] !== undefined ? { montant: +overrides[id] } : {}
    );
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Bureau du conseil</h1>
      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année cible</label>
          <input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} />
        </div>
        <button className="btn-primary" onClick={load}>Charger</button>
      </div>
      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Code</th><th>Libellé</th><th>Service</th><th>Commission</th><th>Override bureau</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-400">Aucun article en attente</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.code}</td>
                <td>{r.libelle}</td>
                <td>{fmt(r.montant_service)} DT</td>
                <td>{fmt(r.montant_commission)} DT</td>
                <td><input className="input w-32 text-sm" value={overrides[r.id] ?? ''}
                  onChange={(e) => setOv({ ...overrides, [r.id]: e.target.value })} /></td>
                <td><button className="btn-primary text-xs py-1" onClick={() => approve(r.id)}>Valider</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
