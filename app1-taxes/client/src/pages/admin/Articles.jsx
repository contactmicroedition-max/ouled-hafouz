import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function Articles() {
  const [rows, setRows] = useState([]);

  async function load() {
    const { data } = await api.get('/admin/articles');
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Articles budgétaires</h1>
      <div className="card mb-4 bg-blue-50 border-blue-200 text-sm">
        Les articles budgétaires sont gérés dans l'application Budget.
        Cette page est en lecture seule — la base est partagée entre les trois apps.
      </div>
      <div className="card p-0">
        <table className="table">
          <thead><tr><th>Code</th><th>Libellé</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}><td>{r.code}</td><td>{r.libelle}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
