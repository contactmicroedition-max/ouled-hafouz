import { useEffect, useState } from 'react';
import api from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const fmt = (n) => (Number(n) || 0).toFixed(3) + ' DT';

export default function AdminDashboard() {
  const [rec, setRec] = useState([]);
  const [dep, setDep] = useState([]);
  const [indics, setIndics] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    api.get('/public/budget/recettes').then((r) => setRec(r.data));
    api.get('/public/budget/depenses').then((r) => setDep(r.data));
    api.get('/public/indicateurs').then((r) => setIndics(r.data));
  }, []);

  const chartData = rec.map((r) => {
    const d = dep.find((x) => +x.annee === +r.annee) || {};
    return { annee: r.annee, recettes: +r.realise, depenses: +(d.realise || 0) };
  });

  const indic = (id) => indics.find((i) => i.id === id);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tableau de bord budgétaire</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { id: 'taux_recouvrement',    label: 'Taux recouvrement', c: 'bg-green-500' },
          { id: 'excedent_deficit',     label: 'Excédent / Déficit', c: 'bg-blue-500'  },
          { id: 'ratio_invest',         label: "Ratio investissement", c: 'bg-purple-500'},
          { id: 'evolution_recettes',   label: 'Évolution recettes', c: 'bg-orange-500'},
        ].map(({ id, label, c }) => {
          const i = indic(id);
          return (
            <div key={id} className="card">
              <div className="text-xs text-gray-500">{label}</div>
              <div className="text-2xl font-bold mt-1">{i ? `${Number(i.valeur).toFixed(1)} ${i.unite}` : '—'}</div>
              <div className={`h-1 mt-3 rounded ${c}`} />
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Recettes vs Dépenses réalisées</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="annee" />
            <YAxis tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Bar dataKey="recettes" fill="#16a34a" name="Recettes" />
            <Bar dataKey="depenses" fill="#dc2626" name="Dépenses" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex gap-3">
        <a href="/api/export/budget-excel" className="btn-primary">Export prévisionnel Excel</a>
        <a href="/api/export/budget-previsionnel" className="btn-secondary">Export PDF</a>
      </div>
    </div>
  );
}
