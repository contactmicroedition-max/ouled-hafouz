import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function TP() {
  const [rows, setRows] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/locals', { params: { limit: 500 } });
      const out = [];
      for (const l of data.data) {
        const r = await api.get(`/locals/${l.id}/tp`);
        r.data.filter((x) => x.annee === year).forEach((row) => {
          out.push({ ...row, nom_commercial: l.nom_commercial, local_id: l.id });
        });
      }
      setRows(out);
    })();
  }, []);

  async function remove(id) {
    if (!confirm('Supprimer cette ligne TP ?')) return;
    await api.delete(`/tp/${id}`);
    setRows(rows.filter((r) => r.id !== id));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">TP — Taxe publicitaire — {year}</h1>
      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Local</th><th>Type</th><th>L×l</th><th>Surface</th><th>Montant DT</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.nom_commercial}</td>
                <td>{r.type_enseigne}</td>
                <td>{r.longueur_m}×{r.largeur_m}</td>
                <td>{r.superficie_m2}</td>
                <td>{fmt(r.montant_annuel)}</td>
                <td className="space-x-2">
                  <Link to={`/locals/${r.local_id}`} className="text-brand-500 hover:underline">Voir</Link>
                  <button onClick={() => remove(r.id)} className="text-red-600 hover:underline">Suppr</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
