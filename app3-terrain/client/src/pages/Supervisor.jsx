import { useEffect, useState } from 'react';
import api from '../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function Supervisor() {
  const [data, setData]   = useState(null);
  const [err, setErr]     = useState('');

  useEffect(() => {
    api.get('/supervisor/stats')
       .then((r) => setData(r.data))
       .catch((e) => setErr(e.response?.data?.error || 'Erreur de chargement'));
  }, []);

  if (err) return <div className="card text-red-600">{err}</div>;
  if (!data) return <div className="card text-gray-500">Chargement...</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <div className="card text-center">
          <div className="text-2xl font-bold text-brand-600">{data.totals.total}</div>
          <div className="text-xs text-gray-500">Locaux recensés</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-green-600">{data.totals.today}</div>
          <div className="text-xs text-gray-500">Aujourd'hui</div>
        </div>
        <div className="card text-center col-span-2">
          <div className="text-xs text-gray-500">Montant estimé total</div>
          <div className="text-xl font-bold text-brand-700">{fmt(data.totals.total_estime)} DT</div>
        </div>
      </div>

      <div className="card">
        <div className="font-semibold mb-2">Agents sur le terrain</div>
        <ul className="divide-y">
          {data.agents.map((a) => (
            <li key={a.id} className="py-2 flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{a.prenom} {a.nom}</div>
                <div className="text-xs text-gray-500">{a.zone_assignee || 'Zone non assignée'}</div>
              </div>
              <div className="text-right">
                <div className="text-sm"><strong>{a.nb_locaux_aujourdhui}</strong> aujourd'hui</div>
                <div className="text-xs text-gray-500">{a.nb_locaux} au total</div>
              </div>
            </li>
          ))}
          {data.agents.length === 0 && (
            <li className="py-4 text-center text-gray-400 text-sm">Aucun agent actif</li>
          )}
        </ul>
      </div>

      <div className="card">
        <div className="font-semibold mb-2">Saisies récentes</div>
        <ul className="divide-y text-sm">
          {data.recent.map((r) => (
            <li key={r.id} className="py-2 flex justify-between items-center">
              <div className="min-w-0">
                <div className="font-medium truncate">{r.nom_commercial}</div>
                <div className="text-xs text-gray-500 truncate">
                  {r.agent_prenom} {r.agent_nom} • {r.zone} • {r.activite}
                </div>
              </div>
              <div className="font-mono text-xs text-brand-700 whitespace-nowrap">{fmt(r.montant_total_estime)} DT</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
