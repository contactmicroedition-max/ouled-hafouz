import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function Indicateurs() {
  const [indics, setIndics] = useState([]);
  const [annee, setAnnee]   = useState(new Date().getFullYear());

  async function load() {
    const { data } = await api.get('/public/indicateurs', { params: { annee } });
    setIndics(data);
  }
  useEffect(() => { load(); }, []);

  const colors = ['bg-green-500','bg-blue-500','bg-purple-500','bg-orange-500','bg-red-500'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Indicateurs financiers</h1>
        <div className="flex gap-2 items-center">
          <label className="text-sm font-medium">Année :</label>
          <input className="input w-24" value={annee} onChange={(e) => setAnnee(+e.target.value)} />
          <button className="btn-primary" onClick={load}>Calculer</button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {indics.map((i, idx) => (
          <div key={i.id} className="card">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-gray-500 mb-1">{i.label}</div>
                <div className="text-3xl font-bold text-gray-800">
                  {Number(i.valeur).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}
                  <span className="text-sm font-normal text-gray-500 ml-1">{i.unite}</span>
                </div>
                <div className="text-xs text-gray-400 mt-2 italic">{i.formule}</div>
              </div>
              <div className={`w-3 h-16 rounded-full ${colors[idx % colors.length]}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
