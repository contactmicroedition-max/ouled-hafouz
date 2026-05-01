import { useState } from 'react';
import api from '../../api/client';

const fmt = (n) => (Number(n) || 0).toFixed(3);

export default function Recettes() {
  const [q, setQ] = useState('');
  const [locals, setLocals] = useState([]);
  const [titres, setTitres] = useState([]);
  const [selectedTitre, setSelectedTitre] = useState(null);
  const [form, setForm] = useState({ montant_paye: '', mode_paiement: 'espece', reference_cheque: '' });
  const [success, setSuccess] = useState(null);

  async function search() {
    const { data } = await api.get('/locals', { params: { q, limit: 20 } });
    setLocals(data.data);
    setTitres([]);
    setSelectedTitre(null);
  }

  async function pickLocal(l) {
    const { data } = await api.get('/titres', { params: { local_id: l.id } });
    setTitres(data.filter((t) => t.statut !== 'paye' && t.statut !== 'annule'));
  }

  async function encaisser(e) {
    e.preventDefault();
    const { data } = await api.post('/quittances', {
      titre_id: selectedTitre.id,
      montant_paye: +form.montant_paye,
      mode_paiement: form.mode_paiement,
      reference_cheque: form.reference_cheque || undefined,
    });
    setSuccess(data);
    setSelectedTitre(null);
    setForm({ montant_paye: '', mode_paiement: 'espece', reference_cheque: '' });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Encaissement</h1>

      <div className="card mb-4 flex gap-3">
        <input className="input" placeholder="Rechercher local (nom, gérant, matricule)" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary" onClick={search}>Chercher</button>
      </div>

      {locals.length > 0 && (
        <div className="card p-0 mb-4">
          <table className="table">
            <thead><tr><th>Local</th><th>Gérant</th><th></th></tr></thead>
            <tbody>
              {locals.map((l) => (
                <tr key={l.id}>
                  <td>{l.nom_commercial}</td>
                  <td>{l.prenom_gerant} {l.nom_gerant}</td>
                  <td><button className="text-brand-500 hover:underline" onClick={() => pickLocal(l)}>Voir titres</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {titres.length > 0 && (
        <div className="card p-0 mb-4">
          <table className="table">
            <thead><tr><th>Titre #</th><th>Type</th><th>Année</th><th>Montant</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {titres.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.type_taxe}</td>
                  <td>{t.annee}</td>
                  <td>{fmt(t.montant_total)} DT</td>
                  <td>{t.statut}</td>
                  <td><button className="btn-primary" onClick={() => { setSelectedTitre(t); setForm((f) => ({ ...f, montant_paye: t.montant_total })); }}>Encaisser</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedTitre && (
        <form onSubmit={encaisser} className="card max-w-md space-y-3">
          <h2 className="font-semibold">Titre #{selectedTitre.id} — {selectedTitre.type_taxe} {selectedTitre.annee}</h2>
          <div><label className="label">Montant payé</label><input className="input" value={form.montant_paye} onChange={(e) => setForm({ ...form, montant_paye: e.target.value })} /></div>
          <div>
            <label className="label">Mode</label>
            <select className="input" value={form.mode_paiement} onChange={(e) => setForm({ ...form, mode_paiement: e.target.value })}>
              <option value="espece">Espèces</option>
              <option value="cheque">Chèque</option>
              <option value="virement">Virement</option>
            </select>
          </div>
          {form.mode_paiement !== 'espece' && (
            <div><label className="label">Référence</label><input className="input" value={form.reference_cheque} onChange={(e) => setForm({ ...form, reference_cheque: e.target.value })} /></div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setSelectedTitre(null)}>Annuler</button>
            <button className="btn-primary">Valider</button>
          </div>
        </form>
      )}

      {success && (
        <div className="card mt-4 bg-green-50">
          <div className="font-semibold text-green-700">✓ Quittance créée: {success.numero_quittance}</div>
          <a className="text-brand-500 hover:underline" target="_blank" rel="noreferrer" href={`/api/print/quittance/${success.id}`}>Imprimer quittance</a>
        </div>
      )}
    </div>
  );
}
