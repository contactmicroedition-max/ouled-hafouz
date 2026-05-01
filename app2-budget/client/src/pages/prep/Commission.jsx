import { useEffect, useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

function WorkflowPage({ title, filterStatut, submitLabel, role }) {
  const [rows, setRows]       = useState([]);
  const [annee, setAnnee]     = useState(new Date().getFullYear() + 1);
  const [override, setOverride] = useState({});   // id → montant

  async function load() {
    const { data } = await api.get('/previsionnel', { params: { annee_cible: annee } });
    setRows(data.filter((r) => !filterStatut || r.statut === filterStatut));
  }
  useEffect(() => { load(); }, []);

  async function approve(id) {
    const montant = override[id] !== undefined ? +override[id] : undefined;
    await api.post(`/previsionnel/${id}/submit`, montant !== undefined ? { montant } : {});
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      <div className="card mb-4 flex gap-3 items-end">
        <div><label className="label">Année cible</label>
          <input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} />
        </div>
        <button className="btn-primary" onClick={load}>Charger</button>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead>
            <tr><th>Code</th><th>Libellé</th><th>Type</th><th>Montant service</th><th>Override montant</th><th>Statut</th><th></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan="7" className="text-center py-6 text-gray-400">Aucun article en attente</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.code}</td>
                <td>{r.libelle}</td>
                <td><span className={r.type === 'recette' ? 'text-green-600' : 'text-red-600'}>{r.type}</span></td>
                <td>{fmt(r.montant_service)} DT</td>
                <td>
                  <input className="input w-32 text-sm"
                    placeholder={fmt(r.montant_service)}
                    value={override[r.id] ?? ''}
                    onChange={(e) => setOverride({ ...override, [r.id]: e.target.value })} />
                </td>
                <td><span className="badge-emis">{r.statut}</span></td>
                <td>
                  <button className="btn-primary text-xs py-1" onClick={() => approve(r.id)}>{submitLabel}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function PrepCommission() {
  return <WorkflowPage title="Commission financière" filterStatut="soumis" submitLabel="Valider commission" role="commission_financiere" />;
}
