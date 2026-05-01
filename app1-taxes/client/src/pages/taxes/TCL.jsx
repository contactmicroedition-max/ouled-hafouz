import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function TCL() {
  const [rows, setRows] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/locals', { params: { limit: 500 } });
      const locals = data.data;
      const out = [];
      for (const l of locals) {
        const r = await api.get(`/locals/${l.id}/tcl`);
        const row = r.data.find((x) => x.annee === year);
        if (row) out.push({ ...row, nom_commercial: l.nom_commercial, local_id: l.id });
      }
      setRows(out);
    })();
  }, []);

  const total = rows.reduce((s, r) => s + Number(r.montant_annuel || 0), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">TCL — {year}</h1>
      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Local</th><th>Superficie m²</th><th>Taux</th><th>Montant DT</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.nom_commercial}</td>
                <td>{r.superficie_m2}</td>
                <td>{r.taux_reference}</td>
                <td>{fmt(r.montant_annuel)}</td>
                <td><Link to={`/locals/${r.local_id}`} className="text-brand-500 hover:underline">Éditer</Link></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan="3" className="px-3 py-2 font-semibold text-right">Total</td><td className="px-3 py-2 font-semibold">{fmt(total)} DT</td><td></td></tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
