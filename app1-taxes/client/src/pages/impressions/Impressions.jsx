import { useState } from 'react';

export default function Impressions() {
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [localId, setLocalId] = useState('');
  const token = localStorage.getItem('taxes_token');

  function openPdf(path) {
    // Authenticated PDF open: fetch blob and open.
    fetch(path, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.blob())
      .then((b) => window.open(URL.createObjectURL(b), '_blank'));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Centre d'impressions</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Rôle de suivi</h2>
          <div className="flex gap-2 items-end">
            <div><label className="label">Année</label><input className="input w-24" value={annee} onChange={(e) => setAnnee(e.target.value)} /></div>
            <button className="btn-primary" onClick={() => openPdf(`/api/print/role-suivi?annee=${annee}`)}>Imprimer</button>
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-2">Rôle complémentaire</h2>
          <button className="btn-primary" onClick={() => openPdf(`/api/print/role-complementaire?annee=${annee}`)}>Imprimer</button>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-2">Avis d'imposition</h2>
          <div className="flex gap-2 items-end">
            <div><label className="label">ID local</label><input className="input w-32" value={localId} onChange={(e) => setLocalId(e.target.value)} /></div>
            <button className="btn-primary" onClick={() => openPdf(`/api/print/avis/${localId}`)}>Imprimer</button>
          </div>
        </div>
      </div>
    </div>
  );
}
