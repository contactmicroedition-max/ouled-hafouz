import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function Journalier() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState(null);

  async function load() {
    const { data } = await api.get('/quittances/journalier', { params: { date } });
    setData(data);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">État journalier</h1>

      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Date</label><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <button className="btn-primary" onClick={load}>Afficher</button>
      </div>

      {data && (
        <div className="card p-0">
          <table className="table">
            <thead><tr><th>N°</th><th>Local</th><th>Type</th><th>Mode</th><th>Montant</th></tr></thead>
            <tbody>
              {data.quittances.map((q) => (
                <tr key={q.id}>
                  <td>{q.numero_quittance}</td>
                  <td>{q.nom_commercial}</td>
                  <td>{q.type_taxe}</td>
                  <td>{q.mode_paiement}</td>
                  <td>{fmt(q.montant_paye)} DT</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan="4" className="px-3 py-2 font-semibold text-right">Total</td><td className="px-3 py-2 font-semibold">{fmt(data.total)} DT</td></tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
