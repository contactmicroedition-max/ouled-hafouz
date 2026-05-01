import { useState } from 'react';
import api from '../../api/client';

const EXAMPLE = `# Format: CODE_ARTICLE;PREVISIONNEL;REALISE;ANNEE[;MOIS]
11-111;50000;42000;2024
11-112;12000;10500;2024
30-100;180000;175000;2024
30-100;15000;14200;2024;1
30-100;14800;14100;2024;2`;

export default function ImportAdab() {
  const [file, setFile]       = useState(null);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);

  async function doImport(e) {
    e.preventDefault();
    if (!file) return;
    setLoading(true); setResult(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/entries/import-adab', fd);
      setResult(data);
    } catch (err) {
      setResult({ error: err.response?.data?.error || 'Erreur' });
    } finally { setLoading(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Import fichier ADAB</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={doImport} className="card space-y-4">
          <p className="text-sm text-gray-600">
            Importez un fichier plat (.csv / .txt) extrait d'ADAB.
            Le fichier doit contenir une ligne par article avec le format ci-contre.
          </p>
          <div>
            <label className="label">Fichier ADAB</label>
            <input type="file" accept=".csv,.txt" onChange={(e) => setFile(e.target.files[0])} className="text-sm" />
          </div>
          <button className="btn-primary" disabled={loading || !file}>
            {loading ? 'Import en cours...' : 'Importer'}
          </button>

          {result && !result.error && (
            <div className="bg-green-50 border border-green-200 p-3 rounded text-sm">
              <div className="font-semibold text-green-700">✓ {result.imported} ligne(s) importée(s)</div>
              {result.errors?.length > 0 && (
                <div className="mt-2 text-red-600">
                  <div className="font-semibold">Erreurs ({result.errors.length}) :</div>
                  {result.errors.map((e, i) => <div key={i}>{e}</div>)}
                </div>
              )}
            </div>
          )}
          {result?.error && <div className="text-red-600 text-sm">{result.error}</div>}
        </form>

        <div className="card">
          <div className="label mb-2">Format attendu</div>
          <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto leading-relaxed">{EXAMPLE}</pre>
          <div className="text-xs text-gray-400 mt-2">Séparateur : <code>;</code> ou <code>,</code> ou tabulation</div>
        </div>
      </div>
    </div>
  );
}
