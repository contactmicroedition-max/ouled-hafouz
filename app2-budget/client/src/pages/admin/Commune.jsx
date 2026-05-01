import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminCommune() {
  const [f, setF] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/admin/commune').then((r) => setF(r.data || {}));
  }, []);

  async function save(e) {
    e.preventDefault();
    await api.put('/admin/commune', f);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function uploadLogo(e) {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    const { data } = await api.post('/admin/commune/logo', fd);
    setF((prev) => ({ ...prev, logo_url: data.logo_url }));
  }

  const fields = [
    ['nom', 'Nom de la commune'],
    ['gouvernorat', 'Gouvernorat'],
    ['population', 'Population'],
    ['email', 'Email'],
    ['telephone', 'Téléphone'],
    ['coordonnees', 'Coordonnées GPS'],
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Profil de la commune</h1>
      <form onSubmit={save} className="card grid grid-cols-2 gap-4">
        {fields.map(([k, label]) => (
          <div key={k}>
            <label className="label">{label}</label>
            <input className="input" value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          </div>
        ))}
        <div className="col-span-2">
          <label className="label">Logo</label>
          {f.logo_url && <img src={f.logo_url} alt="logo" className="h-16 mb-2" />}
          <input type="file" accept="image/*" onChange={uploadLogo} />
        </div>
        <div className="col-span-2 flex items-center gap-3">
          <button className="btn-primary">Sauvegarder</button>
          {saved && <span className="text-green-600 text-sm">✓ Enregistré</span>}
        </div>
      </form>
    </div>
  );
}
