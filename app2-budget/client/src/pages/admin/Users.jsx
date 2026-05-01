import { useEffect, useState } from 'react';
import api from '../../api/client';

const ROLES = ['admin','responsable','subordonne','commission_financiere','bureau_conseil','conseil','tutelle'];

export default function AdminUsers() {
  const [users, setUsers]   = useState([]);
  const [dirs, setDirs]     = useState([]);
  const [form, setForm]     = useState({ nom:'', prenom:'', email:'', password:'', role:'responsable', direction_id:'' });

  async function load() {
    const [u, d] = await Promise.all([api.get('/users'), api.get('/admin/directions')]);
    setUsers(u.data); setDirs(d.data);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    await api.post('/users', { ...form, direction_id: form.direction_id || null });
    await load();
    setForm({ nom:'', prenom:'', email:'', password:'', role:'responsable', direction_id:'' });
  }

  async function toggle(u) {
    await api.put(`/users/${u.id}`, { ...u, actif: !u.actif, direction_id: u.direction_id });
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Utilisateurs</h1>

      <form onSubmit={create} className="card grid grid-cols-2 gap-3 mb-4">
        <div><label className="label">Nom</label><input className="input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required /></div>
        <div><label className="label">Prénom</label><input className="input" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></div>
        <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        <div><label className="label">Mot de passe</label><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
        <div><label className="label">Rôle</label>
          <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div><label className="label">Direction</label>
          <select className="input" value={form.direction_id} onChange={(e) => setForm({ ...form, direction_id: e.target.value })}>
            <option value="">— Sans direction —</option>
            {dirs.map((d) => <option key={d.id} value={d.id}>{d.nom}</option>)}
          </select>
        </div>
        <div className="col-span-2 flex justify-end"><button className="btn-primary">Créer</button></div>
      </form>

      <div className="card p-0">
        <table className="table">
          <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Direction</th><th>Actif</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.prenom} {u.nom}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.direction_nom || '—'}</td>
                <td>{u.actif ? '✓' : '✗'}</td>
                <td><button className="text-blue-600 hover:underline text-xs" onClick={() => toggle(u)}>{u.actif ? 'Désactiver' : 'Activer'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
