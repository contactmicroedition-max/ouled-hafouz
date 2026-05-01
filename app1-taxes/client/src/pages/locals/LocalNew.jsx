import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';

const fields = [
  ['nom_commercial', 'Nom commercial'],
  ['activite', 'Activité'],
  ['nom_gerant', 'Nom gérant'],
  ['prenom_gerant', 'Prénom gérant'],
  ['cin_gerant', 'CIN gérant'],
  ['telephone', 'Téléphone'],
  ['nom_proprietaire', 'Nom propriétaire'],
  ['matricule_fiscal', 'Matricule fiscal'],
  ['zone', 'Zone'],
  ['numero_rue', 'N° rue'],
  ['adresse', 'Adresse'],
];

export default function LocalNew() {
  const navigate = useNavigate();
  const [f, setF] = useState({});
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      const { data } = await api.post('/locals', f);
      navigate(`/locals/${data.id}`);
    } catch (e) {
      setErr(e.response?.data?.error || 'Erreur');
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Nouveau local</h1>
      <form onSubmit={submit} className="card grid grid-cols-2 gap-4">
        {fields.map(([k, label]) => (
          <div key={k} className={k === 'adresse' ? 'col-span-2' : ''}>
            <label className="label">{label}</label>
            <input
              className="input"
              value={f[k] || ''}
              onChange={(e) => setF({ ...f, [k]: e.target.value })}
            />
          </div>
        ))}
        {err && <div className="col-span-2 text-red-600">{err}</div>}
        <div className="col-span-2 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate('/locals')}>Annuler</button>
          <button className="btn-primary">Enregistrer</button>
        </div>
      </form>
    </div>
  );
}
