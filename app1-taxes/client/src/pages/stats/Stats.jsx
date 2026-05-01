import { useEffect, useState } from 'react';
import api from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const fmt = (n) => (Number(n) || 0).toFixed(3) + ' DT';

export default function Stats() {
  const [prev, setPrev] = useState([]);
  const [comp, setComp] = useState([]);
  const year = new Date().getFullYear();

  useEffect(() => {
    api.get('/stats/previsions', { params: { annee: year } }).then((r) => setPrev(r.data));
    api.get('/stats/comparaison').then((r) => setComp(r.data));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Statistiques</h1>

      <div className="card">
        <h2 className="font-semibold mb-4">Prévisionnel vs réalisé — {year}</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={prev.map((r) => ({ ...r, previsionnel: +r.previsionnel, realise: +r.realise }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="type_taxe" />
            <YAxis />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Bar dataKey="previsionnel" fill="#1F4E79" />
            <Bar dataKey="realise" fill="#22c55e" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Comparaison annuelle (5 ans)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={comp.slice().reverse().map((r) => ({ annee: r.annee, total: +r.total }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="annee" />
            <YAxis />
            <Tooltip formatter={(v) => fmt(v)} />
            <Bar dataKey="total" fill="#1F4E79" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
