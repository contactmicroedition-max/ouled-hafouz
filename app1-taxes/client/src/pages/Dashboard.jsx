import { useEffect, useState } from 'react';
import api from '../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const fmt = (n) => (Number(n) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' DT';

function Stat({ label, value, color = 'bg-brand-500' }) {
  return (
    <div className="card">
      <div className="text-xs text-gray-500 uppercase">{label}</div>
      <div className={`mt-2 text-2xl font-bold`}>{value}</div>
      <div className={`h-1 mt-3 rounded ${color}`} />
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/stats/dashboard').then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return <div>Chargement...</div>;

  const chart = Array.from({ length: 12 }, (_, i) => {
    const r = data.monthly.find((m) => m.mois === i + 1);
    return { mois: i + 1, total: r ? Number(r.total) : 0 };
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tableau de bord — {data.annee}</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Stat label="Locaux actifs" value={data.nb_locals} />
        <Stat label="Total émis" value={fmt(data.total_titres)} />
        <Stat label="Total encaissé" value={fmt(data.total_encaisse)} color="bg-green-500" />
        <Stat label="Taux recouvrement" value={`${data.taux_recouvrement}%`} color="bg-yellow-500" />
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Encaissements mensuels</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chart}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mois" />
            <YAxis />
            <Tooltip formatter={(v) => fmt(v)} />
            <Bar dataKey="total" fill="#1F4E79" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 card">
        <div className="text-gray-700">
          <strong>{data.nb_impayes}</strong> titres impayés ou partiels en attente.
        </div>
      </div>
    </div>
  );
}
