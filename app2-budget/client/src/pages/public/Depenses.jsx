import { useEffect, useState } from 'react';
import api from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts';

const fmt = (n) => (Number(n) || 0).toFixed(3) + ' DT';
const COLORS = ['#dc2626','#f97316','#f59e0b','#84cc16','#06b6d4','#8b5cf6','#ec4899'];

export default function Depenses() {
  const [annual, setAnnual] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    api.get('/public/budget/depenses').then((r) => setAnnual(r.data));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dépenses budgétaires</h1>
        <a href="/api/public/export/csv" className="btn-secondary">Export CSV</a>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Dépenses — 5 ans</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={annual.map((r) => ({ annee: r.annee, previsionnel: +r.previsionnel, realise: +r.realise }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="annee" />
            <YAxis tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Bar dataKey="previsionnel" fill="#fca5a5" name="Prévisionnel" />
            <Bar dataKey="realise"      fill="#dc2626" name="Réalisé" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-0 overflow-x-auto">
        <table className="table">
          <thead><tr><th>Année</th><th>Prévisionnel</th><th>Réalisé</th><th>Écart</th></tr></thead>
          <tbody>
            {annual.map((r) => {
              const ecart = (+r.realise - +r.previsionnel).toFixed(3);
              return (
                <tr key={r.annee}>
                  <td>{r.annee}</td>
                  <td>{fmt(r.previsionnel)}</td>
                  <td>{fmt(r.realise)}</td>
                  <td className={+ecart > 0 ? 'text-red-600' : 'text-green-600'}>{ecart} DT</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
