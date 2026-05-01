import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function Recap() {
  const [rows, setRows] = useState([]);
  const [annee, setAnnee] = useState(new Date().getFullYear());

  async function load() {
    const { data } = await api.get('/quittances/recap', { params: { annee } });
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  const total = rows.reduce((s, r) => s + Number(r.total), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Récapitulatif par article budgétaire</h1>
      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année</label><input className="input w-24" value={annee} onChange={(e) => setAnnee(e.target.value)} /></div>
        <button className="btn-primary" onClick={load}>Afficher</button>
      </div>
      <div className="card p-0">
        <table className="table">
          <thead><tr><th>Type de taxe</th><th>Nombre</th><th>Total encaissé</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.type_taxe}><td>{r.type_taxe}</td><td>{r.nb}</td><td>{fmt(r.total)} DT</td></tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan="2" className="px-3 py-2 font-semibold text-right">Total</td><td className="px-3 py-2 font-semibold">{fmt(total)} DT</td></tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
