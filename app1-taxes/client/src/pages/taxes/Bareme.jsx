import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function Bareme() {
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ type_taxe: 'TCL', clef: 'default', taux: '', annee: new Date().getFullYear() });

  async function load() {
    const { data } = await api.get('/tcl/bareme');
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    await api.post('/bareme', { ...f, taux: +f.taux, annee: +f.annee });
    setF({ ...f, clef: 'default', taux: '' });
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Barèmes municipaux</h1>

      <form onSubmit={save} className="card flex items-end gap-3 mb-4 flex-wrap">
        <div>
          <label className="label">Type</label>
          <select className="input" value={f.type_taxe} onChange={(e) => setF({ ...f, type_taxe: e.target.value })}>
            <option>TCL</option><option>OPVP</option><option>TP</option>
          </select>
        </div>
        <div><label className="label">Clef</label><input className="input" value={f.clef} onChange={(e) => setF({ ...f, clef: e.target.value })} /></div>
        <div><label className="label">Taux</label><input className="input w-32" value={f.taux} onChange={(e) => setF({ ...f, taux: e.target.value })} /></div>
        <div><label className="label">Année</label><input className="input w-24" value={f.annee} onChange={(e) => setF({ ...f, annee: e.target.value })} /></div>
        <button className="btn-primary">Enregistrer</button>
      </form>

      <div className="card p-0">
        <table className="table">
          <thead><tr><th>Type</th><th>Clef</th><th>Taux</th><th>Année</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}><td>{r.type_taxe}</td><td>{r.clef}</td><td>{r.taux}</td><td>{r.annee}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
