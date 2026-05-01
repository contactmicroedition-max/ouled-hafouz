import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminArticles() {
  const [rows, setRows]     = useState([]);
  const [annee, setAnnee]   = useState(new Date().getFullYear());
  const [type, setType]     = useState('');
  const [form, setForm]     = useState({ code:'', libelle:'', type:'recette', annee: new Date().getFullYear(), section:'', chapitre:'' });

  async function load() {
    const { data } = await api.get('/articles', { params: { annee, type: type || undefined } });
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    await api.post('/articles', form);
    await load();
    setForm({ ...form, code: '', libelle: '' });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Articles budgétaires</h1>

      <form onSubmit={save} className="card grid grid-cols-2 gap-3 mb-4">
        <div><label className="label">Code</label><input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div>
        <div className="col-span-1"><label className="label">Type</label>
          <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="recette">Recette</option><option value="depense">Dépense</option>
          </select>
        </div>
        <div className="col-span-2"><label className="label">Libellé</label><input className="input" value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} required /></div>
        <div><label className="label">Section</label><input className="input" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} /></div>
        <div><label className="label">Année</label><input className="input" value={form.annee} onChange={(e) => setForm({ ...form, annee: +e.target.value })} /></div>
        <div className="col-span-2 flex justify-end"><button className="btn-primary">Enregistrer</button></div>
      </form>

      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Filtre année</label><input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} /></div>
        <div><label className="label">Type</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Tous</option><option value="recette">Recette</option><option value="depense">Dépense</option>
          </select>
        </div>
        <button className="btn-primary" onClick={load}>Filtrer</button>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Code</th><th>Libellé</th><th>Type</th><th>Section</th><th>Année</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono">{r.code}</td>
                <td>{r.libelle}</td>
                <td><span className={r.type === 'recette' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{r.type}</span></td>
                <td>{r.section}</td>
                <td>{r.annee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
