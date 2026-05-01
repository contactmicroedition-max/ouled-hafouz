import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.user);
      nav('/home');
    } catch (ex) {
      setErr(ex.response?.data?.error || 'Erreur de connexion');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center p-6 bg-gradient-to-b from-brand-500 to-brand-700">
      <div className="max-w-sm mx-auto w-full">
        <div className="text-center mb-8 text-white">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-white/15 flex items-center justify-center text-4xl font-bold mb-3">R</div>
          <h1 className="text-2xl font-bold">Recensement Municipal</h1>
          <p className="opacity-90 text-sm">Commune de Ouled Haffouz</p>
        </div>

        <form onSubmit={submit} className="card space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div>
            <label className="label">Mot de passe</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{err}</div>}
          <button className="btn-primary btn-lg w-full" disabled={busy}>{busy ? 'Connexion...' : 'Se connecter'}</button>
        </form>

        <p className="text-center text-white/80 text-xs mt-6">
          MICROEDITION — Version PWA Terrain
        </p>
      </div>
    </div>
  );
}
