import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/client';

const TABS = ['Info', 'TCL', 'OPVP', 'TP', 'CONM', 'Location', 'Titres'];
const fmt = (n) => (Number(n) || 0).toFixed(3) + ' DT';

export default function LocalDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('Info');
  const year = new Date().getFullYear();

  const [tclForm, setTclForm] = useState({ superficie_m2: '', annee: year });
  const [opvpForm, setOpvpForm] = useState({ longueur_m: '', largeur_m: '', nb_jours: 365, annee: year });
  const [tpForm, setTpForm] = useState({ type_enseigne: 'enseigne', longueur_m: '', largeur_m: '', annee: year });
  const [conmForm, setConmForm] = useState({ frequence_semaine: 2, montant_mensuel: '', annee: year });
  const [locForm, setLocForm] = useState({ loyer_mensuel: '', annee: year });

  async function load() {
    const { data } = await api.get(`/locals/${id}`);
    setData(data);
  }
  useEffect(() => { load(); }, [id]);

  if (!data) return <div>Chargement...</div>;
  const l = data.local;

  async function saveTCL(e) {
    e.preventDefault();
    await api.post(`/locals/${id}/tcl`, { ...tclForm, superficie_m2: +tclForm.superficie_m2, annee: +tclForm.annee });
    await load();
  }
  async function saveOPVP(e) {
    e.preventDefault();
    await api.post(`/locals/${id}/opvp`, {
      longueur_m: +opvpForm.longueur_m, largeur_m: +opvpForm.largeur_m,
      nb_jours: +opvpForm.nb_jours, annee: +opvpForm.annee,
    });
    await load();
  }
  async function saveTP(e) {
    e.preventDefault();
    await api.post(`/locals/${id}/tp`, {
      ...tpForm, longueur_m: +tpForm.longueur_m, largeur_m: +tpForm.largeur_m, annee: +tpForm.annee,
    });
    await load();
  }
  async function saveCONM(e) {
    e.preventDefault();
    await api.post(`/locals/${id}/conm`, { ...conmForm, montant_mensuel: +conmForm.montant_mensuel, annee: +conmForm.annee });
    await load();
  }
  async function saveLoc(e) {
    e.preventDefault();
    await api.post(`/locals/${id}/location`, { ...locForm, loyer_mensuel: +locForm.loyer_mensuel, annee: +locForm.annee });
    await load();
  }

  async function uploadPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('photo', file);
    await api.post(`/locals/${id}/photo`, fd);
    await load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">{l.nom_commercial}</h1>
      <div className="text-gray-500 mb-4">{l.adresse} — {l.zone}</div>

      <div className="flex gap-1 border-b mb-4 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm ${tab === t ? 'border-b-2 border-brand-500 font-semibold text-brand-500' : 'text-gray-600'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Info' && (
        <div className="card grid grid-cols-2 gap-4">
          <div><div className="label">Gérant</div><div>{l.prenom_gerant} {l.nom_gerant}</div></div>
          <div><div className="label">CIN</div><div>{l.cin_gerant}</div></div>
          <div><div className="label">Téléphone</div><div>{l.telephone}</div></div>
          <div><div className="label">Propriétaire</div><div>{l.nom_proprietaire}</div></div>
          <div><div className="label">Matricule fiscal</div><div>{l.matricule_fiscal}</div></div>
          <div><div className="label">Activité</div><div>{l.activite}</div></div>
          <div className="col-span-2">
            <div className="label">Photo façade</div>
            {l.photo_url && <img src={l.photo_url} alt="façade" className="h-32 rounded mb-2" />}
            <input type="file" accept="image/*" onChange={uploadPhoto} />
          </div>
        </div>
      )}

      {tab === 'TCL' && (
        <div className="space-y-4">
          <form onSubmit={saveTCL} className="card flex items-end gap-3">
            <div><label className="label">Superficie m²</label><input className="input" value={tclForm.superficie_m2} onChange={(e) => setTclForm({ ...tclForm, superficie_m2: e.target.value })} /></div>
            <div><label className="label">Année</label><input className="input w-24" value={tclForm.annee} onChange={(e) => setTclForm({ ...tclForm, annee: e.target.value })} /></div>
            <button className="btn-primary">Enregistrer TCL</button>
          </form>
          <div className="card p-0">
            <table className="table">
              <thead><tr><th>Année</th><th>Superficie</th><th>Taux</th><th>Montant annuel</th></tr></thead>
              <tbody>
                {data.tcl.map((r) => (
                  <tr key={r.id}><td>{r.annee}</td><td>{r.superficie_m2}</td><td>{r.taux_reference}</td><td>{fmt(r.montant_annuel)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'OPVP' && (
        <div className="space-y-4">
          <form onSubmit={saveOPVP} className="card flex items-end gap-3 flex-wrap">
            <div><label className="label">Longueur</label><input className="input w-24" value={opvpForm.longueur_m} onChange={(e) => setOpvpForm({ ...opvpForm, longueur_m: e.target.value })} /></div>
            <div><label className="label">Largeur</label><input className="input w-24" value={opvpForm.largeur_m} onChange={(e) => setOpvpForm({ ...opvpForm, largeur_m: e.target.value })} /></div>
            <div><label className="label">Nb jours</label><input className="input w-24" value={opvpForm.nb_jours} onChange={(e) => setOpvpForm({ ...opvpForm, nb_jours: e.target.value })} /></div>
            <div><label className="label">Année</label><input className="input w-24" value={opvpForm.annee} onChange={(e) => setOpvpForm({ ...opvpForm, annee: e.target.value })} /></div>
            <button className="btn-primary">Enregistrer</button>
          </form>
          <div className="card p-0">
            <table className="table">
              <thead><tr><th>Année</th><th>L×l</th><th>Surface</th><th>Montant</th></tr></thead>
              <tbody>
                {data.opvp.map((r) => (
                  <tr key={r.id}><td>{r.annee}</td><td>{r.longueur_m}×{r.largeur_m}</td><td>{r.superficie_m2}</td><td>{fmt(r.montant_annuel)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'TP' && (
        <div className="space-y-4">
          <form onSubmit={saveTP} className="card flex items-end gap-3 flex-wrap">
            <div>
              <label className="label">Type</label>
              <select className="input" value={tpForm.type_enseigne} onChange={(e) => setTpForm({ ...tpForm, type_enseigne: e.target.value })}>
                <option value="enseigne">Enseigne</option>
                <option value="vitrine">Vitrine</option>
                <option value="rideau">Rideau</option>
                <option value="panneau">Panneau</option>
              </select>
            </div>
            <div><label className="label">Longueur</label><input className="input w-24" value={tpForm.longueur_m} onChange={(e) => setTpForm({ ...tpForm, longueur_m: e.target.value })} /></div>
            <div><label className="label">Largeur</label><input className="input w-24" value={tpForm.largeur_m} onChange={(e) => setTpForm({ ...tpForm, largeur_m: e.target.value })} /></div>
            <div><label className="label">Année</label><input className="input w-24" value={tpForm.annee} onChange={(e) => setTpForm({ ...tpForm, annee: e.target.value })} /></div>
            <button className="btn-primary">Ajouter</button>
          </form>
          <div className="card p-0">
            <table className="table">
              <thead><tr><th>Année</th><th>Type</th><th>Dimensions</th><th>Montant</th></tr></thead>
              <tbody>
                {data.tp.map((r) => (
                  <tr key={r.id}><td>{r.annee}</td><td>{r.type_enseigne}</td><td>{r.longueur_m}×{r.largeur_m}</td><td>{fmt(r.montant_annuel)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'CONM' && (
        <div className="space-y-4">
          <form onSubmit={saveCONM} className="card flex items-end gap-3 flex-wrap">
            <div><label className="label">Fréquence/semaine</label><input className="input w-24" value={conmForm.frequence_semaine} onChange={(e) => setConmForm({ ...conmForm, frequence_semaine: e.target.value })} /></div>
            <div><label className="label">Montant mensuel</label><input className="input" value={conmForm.montant_mensuel} onChange={(e) => setConmForm({ ...conmForm, montant_mensuel: e.target.value })} /></div>
            <div><label className="label">Année</label><input className="input w-24" value={conmForm.annee} onChange={(e) => setConmForm({ ...conmForm, annee: e.target.value })} /></div>
            <button className="btn-primary">Enregistrer</button>
          </form>
          <div className="card p-0">
            <table className="table">
              <thead><tr><th>Année</th><th>Fréquence</th><th>Mensuel</th><th>Annuel</th></tr></thead>
              <tbody>
                {data.conm.map((r) => (
                  <tr key={r.id}><td>{r.annee}</td><td>{r.frequence_semaine}x</td><td>{fmt(r.montant_mensuel)}</td><td>{fmt(r.montant_annuel)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'Location' && (
        <div className="space-y-4">
          <form onSubmit={saveLoc} className="card flex items-end gap-3 flex-wrap">
            <div><label className="label">Loyer mensuel</label><input className="input" value={locForm.loyer_mensuel} onChange={(e) => setLocForm({ ...locForm, loyer_mensuel: e.target.value })} /></div>
            <div><label className="label">Année</label><input className="input w-24" value={locForm.annee} onChange={(e) => setLocForm({ ...locForm, annee: e.target.value })} /></div>
            <button className="btn-primary">Enregistrer</button>
          </form>
          <div className="card p-0">
            <table className="table">
              <thead><tr><th>Année</th><th>Mensuel</th><th>Annuel</th></tr></thead>
              <tbody>
                {data.location.map((r) => (
                  <tr key={r.id}><td>{r.annee}</td><td>{fmt(r.loyer_mensuel)}</td><td>{fmt(r.loyer_annuel)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'Titres' && (
        <div className="card p-0">
          <table className="table">
            <thead><tr><th>Année</th><th>Type</th><th>Montant</th><th>Statut</th></tr></thead>
            <tbody>
              {data.titres.map((t) => (
                <tr key={t.id}>
                  <td>{t.annee}</td><td>{t.type_taxe}</td><td>{fmt(t.montant_total)}</td>
                  <td><span className={`px-2 py-1 rounded text-xs ${t.statut === 'paye' ? 'bg-green-100 text-green-700' : t.statut === 'partiel' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{t.statut}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
