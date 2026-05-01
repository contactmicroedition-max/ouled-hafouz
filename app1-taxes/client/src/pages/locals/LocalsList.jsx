import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

export default function LocalsList() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [zone, setZone] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    const params = {};
    if (q) params.q = q;
    if (zone) params.zone = zone;
    const { data } = await api.get('/locals', { params });
    setRows(data.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function exportCSV() {
    const headers = ['id', 'nom_commercial', 'nom_gerant', 'zone', 'activite', 'matricule_fiscal'];
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'locaux.csv';
    a.click();
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Locaux commerciaux</h1>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={exportCSV}>Export CSV</button>
          <Link to="/locals/new" className="btn-primary">+ Nouveau local</Link>
        </div>
      </div>

      <div className="card mb-4 flex gap-3">
        <input className="input" placeholder="Recherche (nom, gérant, matricule)..." value={q} onChange={(e) => setQ(e.target.value)} />
        <input className="input max-w-xs" placeholder="Zone" value={zone} onChange={(e) => setZone(e.target.value)} />
        <button className="btn-primary" onClick={load}>Filtrer</button>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom commercial</th>
              <th>Gérant</th>
              <th>Zone</th>
              <th>Activité</th>
              <th>Matricule</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="7" className="text-center py-4">Chargement...</td></tr>}
            {!loading && rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.nom_commercial}</td>
                <td>{r.prenom_gerant} {r.nom_gerant}</td>
                <td>{r.zone}</td>
                <td>{r.activite}</td>
                <td>{r.matricule_fiscal}</td>
                <td><Link className="text-brand-500 hover:underline" to={`/locals/${r.id}`}>Voir</Link></td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan="7" className="text-center py-4 text-gray-500">Aucun local</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
