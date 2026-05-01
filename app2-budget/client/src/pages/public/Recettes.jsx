import { useEffect, useState } from 'react';
import api from '../../api/client';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';

const fmt = (n) => (Number(n) || 0).toFixed(3) + ' DT';

export default function Recettes() {
  const [annual, setAnnual]   = useState([]);
  const [monthly, setMonthly] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    api.get('/public/budget/recettes').then((r) => setAnnual(r.data));
    api.get(`/public/budget/mensuel/${year}`).then((r) =>
      setMonthly(r.data.filter((d) => d.type === 'recette'))
    );
  }, []);

  const months = Array.from({ length: 12 }, (_, i) => {
    const m = monthly.find((x) => +x.mois === i + 1);
    return { mois: i + 1, realise: m ? +m.realise : 0, previsionnel: m ? +m.previsionnel : 0 };
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Recettes budgétaires</h1>
        <a href="/api/public/export/excel" className="btn-primary">Export Excel</a>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Comparaison annuelle (5 ans)</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={annual.map((r) => ({ annee: r.annee, previsionnel: +r.previsionnel, realise: +r.realise }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="annee" />
            <YAxis tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Bar dataKey="previsionnel" fill="#86efac" name="Prévisionnel" />
            <Bar dataKey="realise"      fill="#16a34a" name="Réalisé" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Tendance mensuelle {year}</h2>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={months}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mois" />
            <YAxis tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Line type="monotone" dataKey="previsionnel" stroke="#86efac" name="Prévisionnel" />
            <Line type="monotone" dataKey="realise"      stroke="#16a34a" name="Réalisé" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Année</th><th>Prévisionnel</th><th>Réalisé</th><th>Taux</th></tr></thead>
          <tbody>
            {annual.map((r) => {
              const taux = r.previsionnel > 0 ? ((r.realise / r.previsionnel) * 100).toFixed(1) : '—';
              return (
                <tr key={r.annee}>
                  <td>{r.annee}</td>
                  <td>{fmt(r.previsionnel)}</td>
                  <td>{fmt(r.realise)}</td>
                  <td>{taux}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
