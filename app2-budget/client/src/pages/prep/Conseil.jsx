import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function PrepConseil() {
  const [rows, setRows]   = useState([]);
  const [annee, setAnnee] = useState(new Date().getFullYear() + 1);
  const [ov, setOv]       = useState({});

  async function load() {
    const { data } = await api.get('/previsionnel', { params: { annee_cible: annee } });
    setRows(data.filter((r) => r.statut === 'bureau'));
  }
  useEffect(() => { load(); }, []);

  async function approve(id) {
    await api.post(`/previsionnel/${id}/submit`, ov[id] !== undefined ? { montant: +ov[id] } : {});
    await load();
  }

  async function exportPdf() {
    window.open(`/api/export/budget-previsionnel?annee_cible=${annee}`, '_blank');
  }
  async function exportExcel() {
    window.open(`/api/export/budget-excel?annee_cible=${annee}`, '_blank');
  }

  const total = rows.reduce((s, r) => s + (Number(r.montant_bureau) || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Conseil municipal</h1>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={exportPdf}>Export PDF</button>
          <button className="btn-primary"   onClick={exportExcel}>Export Excel</button>
        </div>
      </div>

      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année cible</label>
          <input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} />
        </div>
        <button className="btn-primary" onClick={load}>Charger</button>
        {rows.length > 0 && <div className="text-sm text-gray-600">Total bureau: <strong>{fmt(total)} DT</strong></div>}
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Code</th><th>Libellé</th><th>Commission</th><th>Bureau</th><th>Override conseil</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6" className="text-center py-6 text-gray-400">Aucun article</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.code}</td>
                <td>{r.libelle}</td>
                <td>{fmt(r.montant_commission)} DT</td>
                <td>{fmt(r.montant_bureau)} DT</td>
                <td><input className="input w-32 text-sm" value={ov[r.id] ?? ''}
                  onChange={(e) => setOv({ ...ov, [r.id]: e.target.value })} /></td>
                <td><button className="btn-primary text-xs py-1" onClick={() => approve(r.id)}>Approuver</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
