import { useState } from 'react';
import api from '../../api/client';

export default function TitresGenerate() {
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.post('/titres/generate', { annee: +annee });
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Génération des titres de perception</h1>
      <div className="card max-w-md space-y-4">
        <p className="text-sm text-gray-600">
          Génère automatiquement les titres de perception pour tous les locaux ayant des taxes enregistrées (TCL, OPVP, TP, CONM, Location) pour l'année sélectionnée.
        </p>
        <div>
          <label className="label">Année</label>
          <input className="input" value={annee} onChange={(e) => setAnnee(e.target.value)} />
        </div>
        <button className="btn-primary" onClick={generate} disabled={loading}>
          {loading ? 'Génération...' : 'Lancer la génération'}
        </button>
        {result && (
          <div className="bg-green-100 text-green-700 p-3 rounded">
            ✓ {result.generated} titre(s) généré(s).
          </div>
        )}
      </div>
    </div>
  );
}
