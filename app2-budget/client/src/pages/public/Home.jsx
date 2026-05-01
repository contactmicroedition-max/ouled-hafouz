import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

const fmt = (n) => (Number(n) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 3 }) + ' DT';

export default function Home() {
  const [commune, setCommune]   = useState(null);
  const [rec, setRec]           = useState([]);
  const [dep, setDep]           = useState([]);
  const [indics, setIndics]     = useState([]);

  useEffect(() => {
    api.get('/public/commune').then((r) => setCommune(r.data));
    api.get('/public/budget/recettes').then((r) => setRec(r.data));
    api.get('/public/budget/depenses').then((r) => setDep(r.data));
    api.get('/public/indicateurs').then((r) => setIndics(r.data));
  }, []);

  // Merge recettes & dépenses by year for combo chart
  const chartData = rec.map((r) => {
    const d = dep.find((x) => +x.annee === +r.annee) || {};
    return { annee: r.annee, recettes: +r.realise, depenses: +(d.realise || 0) };
  });

  const indic = (id) => indics.find((i) => i.id === id);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="card flex items-center gap-6">
        {commune?.logo_url && <img src={commune.logo_url} className="h-20" alt="logo" />}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{commune?.nom}</h1>
          <div className="text-gray-500">{commune?.gouvernorat} — Population: {commune?.population?.toLocaleString('fr-FR')} hab.</div>
          <div className="text-sm text-gray-400 mt-1">{commune?.email} | {commune?.telephone}</div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { id: 'taux_recouvrement',    label: 'Taux recouvrement', color: 'text-green-600' },
          { id: 'recettes_propres_hab', label: 'Recettes / hab.',   color: 'text-blue-600'  },
          { id: 'ratio_invest',         label: "Ratio invest.",     color: 'text-purple-600'},
          { id: 'evolution_recettes',   label: 'Évolution rec.',    color: 'text-orange-600'},
          { id: 'excedent_deficit',     label: 'Excédent/Déficit',  color: 'text-red-600'   },
        ].map(({ id, label, color }) => {
          const i = indic(id);
          return (
            <div key={id} className="card text-center">
              <div className="text-xs text-gray-500 mb-1">{label}</div>
              <div className={`text-xl font-bold ${color}`}>{i ? `${Number(i.valeur).toFixed(1)} ${i.unite}` : '—'}</div>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div className="card">
        <h2 className="font-semibold mb-4 text-gray-700">Recettes & Dépenses — 5 dernières années</h2>
        <ResponsiveContainer width="100%" height={280}>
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

      {/* Nav cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          ['/budget/recettes',    'Recettes',    'Détail des recettes communales sur 5 ans'],
          ['/budget/depenses',    'Dépenses',    'Détail des dépenses communales sur 5 ans'],
          ['/budget/indicateurs', 'Indicateurs', 'Indicateurs financiers clés'],
        ].map(([to, title, desc]) => (
          <Link key={to} to={to} className="card hover:shadow-lg transition block">
            <div className="font-semibold text-brand-600 mb-1">{title} →</div>
            <div className="text-sm text-gray-500">{desc}</div>
          </Link>
        ))}
      </div>

      {/* Export buttons */}
      <div className="flex gap-3">
        <a href="/api/public/export/excel" className="btn-primary">Export Excel</a>
        <a href="/api/public/export/csv"   className="btn-secondary">Export CSV</a>
      </div>
    </div>
  );
}
