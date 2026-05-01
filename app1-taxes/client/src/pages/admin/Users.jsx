import { useEffect, useState } from 'react';
import api from '../../api/client';

const ROLES = ['admin', 'agent_saisie', 'receveur', 'superviseur'];

export default function Users() {
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ nom: '', prenom: '', email: '', password: '', role: 'agent_saisie' });

  async function load() {
    const { data } = await api.get('/admin/users');
    setRows(data);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    await api.post('/admin/users', f);
    setF({ nom: '', prenom: '', email: '', password: '', role: 'agent_saisie' });
    await load();
  }

  async function toggleActive(u) {
    await api.put(`/admin/users/${u.id}`, { ...u, actif: !u.actif });
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Utilisateurs</h1>

      <form onSubmit={create} className="card grid grid-cols-2 gap-3 mb-4">
        <div><label className="label">Nom</label><input className="input" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} required /></div>
        <div><label className="label">Prénom</label><input className="input" value={f.prenom} onChange={(e) => setF({ ...f, prenom: e.target.value })} required /></div>
        <div><label className="label">Email</label><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></div>
        <div><label className="label">Mot de passe</label><input className="input" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></div>
        <div>
          <label className="label">Rôle</label>
          <select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="flex items-end"><button className="btn-primary">Créer utilisateur</button></div>
      </form>

      <div className="card p-0">
        <table className="table">
          <thead><tr><th>ID</th><th>Nom</th><th>Email</th><th>Rôle</th><th>Actif</th><th></th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.prenom} {u.nom}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.actif ? '✓' : '✗'}</td>
                <td><button className="text-brand-500 hover:underline" onClick={() => toggleActive(u)}>{u.actif ? 'Désactiver' : 'Activer'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
