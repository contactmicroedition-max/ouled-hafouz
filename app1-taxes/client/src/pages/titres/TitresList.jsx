import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function TitresList() {
  const [rows, setRows] = useState([]);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [statut, setStatut] = useState('');
  const [type, setType] = useState('');

  async function load() {
    const { data } = await api.get('/titres', { params: { annee, statut: statut || undefined, type: type || undefined } });
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Titres de perception</h1>
        <Link to="/titres/generate" className="btn-primary">Générer titres</Link>
      </div>

      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année</label><input className="input w-24" value={annee} onChange={(e) => setAnnee(e.target.value)} /></div>
        <div>
          <label className="label">Statut</label>
          <select className="input" value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="">Tous</option><option>emis</option><option>partiel</option><option>paye</option><option>annule</option>
          </select>
        </div>
        <div>
          <label className="label">Type</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous</option><option>TCL</option><option>OPVP</option><option>TP</option><option>CONM</option><option>LOCATION</option>
          </select>
        </div>
        <button className="btn-primary" onClick={load}>Filtrer</button>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>#</th><th>Local</th><th>Type</th><th>Année</th><th>Montant</th><th>Statut</th></tr></thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.nom_commercial}</td>
                <td>{t.type_taxe}</td>
                <td>{t.annee}</td>
                <td>{fmt(t.montant_total)} DT</td>
                <td>
                  <span className={`px-2 py-1 rounded text-xs ${t.statut === 'paye' ? 'bg-green-100 text-green-700' : t.statut === 'partiel' ? 'bg-yellow-100 text-yellow-700' : t.statut === 'annule' ? 'bg-gray-200' : 'bg-red-100 text-red-700'}`}>{t.statut}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
