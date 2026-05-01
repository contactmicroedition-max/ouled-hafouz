import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function PrepTutelle() {
  const [rows, setRows]   = useState([]);
  const [annee, setAnnee] = useState(new Date().getFullYear() + 1);
  const [ov, setOv]       = useState({});

  async function load() {
    const { data } = await api.get('/previsionnel', { params: { annee_cible: annee } });
    setRows(data.filter((r) => r.statut === 'conseil'));
  }
  useEffect(() => { load(); }, []);

  async function approuver(id) {
    await api.post(`/previsionnel/${id}/submit`, ov[id] !== undefined ? { montant: +ov[id] } : {});
    await load();
  }

  const total = rows.reduce((s, r) => s + (Number(r.montant_conseil) || 0), 0);
  const rec   = rows.filter((r) => r.type === 'recette').reduce((s, r) => s + (Number(r.montant_conseil) || 0), 0);
  const dep   = rows.filter((r) => r.type === 'depense').reduce((s, r) => s + (Number(r.montant_conseil) || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Tutelle — Approbation finale</h1>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => window.open(`/api/export/budget-previsionnel?annee_cible=${annee}`, '_blank')}>PDF final</button>
          <button className="btn-primary"   onClick={() => window.open(`/api/export/budget-excel?annee_cible=${annee}`, '_blank')}>Excel final</button>
        </div>
      </div>

      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année cible</label>
          <input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} />
        </div>
        <button className="btn-primary" onClick={load}>Charger</button>
      </div>

      {rows.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="card text-center"><div className="text-xs text-gray-500">Recettes totales</div><div className="text-xl font-bold text-green-600">{fmt(rec)} DT</div></div>
          <div className="card text-center"><div className="text-xs text-gray-500">Dépenses totales</div><div className="text-xl font-bold text-red-600">{fmt(dep)} DT</div></div>
          <div className="card text-center"><div className="text-xs text-gray-500">Solde</div><div className={`text-xl font-bold ${rec >= dep ? 'text-green-600' : 'text-red-600'}`}>{fmt(rec - dep)} DT</div></div>
        </div>
      )}

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Code</th><th>Libellé</th><th>Type</th><th>Conseil</th><th>Override tutelle</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-400">Aucun article en attente de tutelle</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.code}</td>
                <td>{r.libelle}</td>
                <td><span className={r.type === 'recette' ? 'text-green-600' : 'text-red-600'}>{r.type}</span></td>
                <td>{fmt(r.montant_conseil)} DT</td>
                <td><input className="input w-32 text-sm" value={ov[r.id] ?? ''}
                  onChange={(e) => setOv({ ...ov, [r.id]: e.target.value })} /></td>
                <td><button className="btn-primary text-xs py-1 bg-blue-600 hover:bg-blue-700" onClick={() => approuver(r.id)}>Approuver</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
