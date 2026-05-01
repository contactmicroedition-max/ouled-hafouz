import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { saveLocal } from '../lib/db';
import { getCachedBaremes, syncPending } from '../lib/sync';
import { calcAll } from '../lib/calc';

const ACTIVITES = [
  'Boulangerie','Épicerie','Café','Restaurant','Pharmacie','Boucherie',
  'Coiffeur','Quincaillerie','Vêtements','Électroménager','Mécanicien','Artisan','Autre',
];
const TP_TYPES = [
  { key: 'enseigne', label: 'Enseigne' },
  { key: 'vitrine',  label: 'Vitrine'  },
  { key: 'rideau',   label: 'Rideau'   },
  { key: 'panneau',  label: 'Panneau'  },
];

function uuid() {
  return 'uuid-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export default function CensusNew() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem('terrain_active_session');
    return raw ? JSON.parse(raw) : null;
  });
  const [baremes, setBaremes] = useState({ baremes: {} });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const [form, setForm] = useState({
    client_uuid: uuid(),
    nom_commercial: '', nom_gerant: '', prenom_gerant: '', cin_gerant: '', telephone: '',
    nom_proprietaire: '', matricule_fiscal: '', adresse: '', zone: '', activite: '',
    latitude: null, longitude: null,
    superficie_tcl: '', opvp_longueur: '', opvp_largeur: '',
    tp_items: [],
  });

  useEffect(() => { getCachedBaremes().then(setBaremes); }, []);

  const estimates = useMemo(() => calcAll(form, baremes.baremes || {}), [form, baremes]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function captureGPS() {
    if (!navigator.geolocation) return alert('GPS non disponible sur ce terminal');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set('latitude',  +pos.coords.latitude.toFixed(8));
        set('longitude', +pos.coords.longitude.toFixed(8));
      },
      () => alert('Impossible de capter la position. Activez la géolocalisation.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function onPhotoChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoFile(f);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(f);
  }

  function addTpItem() {
    set('tp_items', [...form.tp_items, { type: 'enseigne', longueur: '', largeur: '' }]);
  }
  function updateTpItem(idx, key, val) {
    const copy = [...form.tp_items];
    copy[idx] = { ...copy[idx], [key]: val };
    set('tp_items', copy);
  }
  function removeTpItem(idx) {
    set('tp_items', form.tp_items.filter((_, i) => i !== idx));
  }

  async function save() {
    if (!session?.id) return alert('Aucune tournée active. Retournez à l\'accueil.');

    // Try to upload photo online — otherwise keep as data URL in the queue
    let photo_url = null;
    if (photoFile && navigator.onLine) {
      try {
        const fd = new FormData();
        fd.append('photo', photoFile);
        const { data } = await api.post('/locaux/photo', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        photo_url = data.url;
      } catch {
        photo_url = photoPreview; // data URL fallback
      }
    } else if (photoPreview) {
      photo_url = photoPreview;
    }

    const record = {
      ...form,
      session_id: session.id,
      photo_url,
      ...estimates,
      sync_status: 'pending',
      created_at: new Date().toISOString(),
    };
    delete record.total;

    await saveLocal(record);
    if (navigator.onLine) syncPending();

    // reset for next entry
    alert('✅ Saisie enregistrée' + (navigator.onLine ? ' et envoyée' : ' (en attente de sync)'));
    setForm({
      client_uuid: uuid(),
      nom_commercial: '', nom_gerant: '', prenom_gerant: '', cin_gerant: '', telephone: '',
      nom_proprietaire: '', matricule_fiscal: '', adresse: '',
      zone: form.zone, activite: '',
      latitude: null, longitude: null,
      superficie_tcl: '', opvp_longueur: '', opvp_largeur: '',
      tp_items: [],
    });
    setPhotoFile(null); setPhotoPreview(null);
    setStep(1);
  }

  if (!session) {
    return (
      <div className="card text-center space-y-3">
        <div className="text-lg">Aucune tournée active</div>
        <p className="text-sm text-gray-600">Démarrez une tournée depuis l'accueil pour commencer à saisir.</p>
        <button className="btn-primary w-full" onClick={() => nav('/home')}>Retour à l'accueil</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-500">Tournée active</div>
          <div className="font-semibold text-sm">{session.libelle || `#${session.id}`}</div>
        </div>
        <div className="flex gap-1">
          {[1,2,3].map((n) => (
            <div key={n} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === n ? 'bg-brand-500 text-white' : step > n ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {step > n ? '✓' : n}
            </div>
          ))}
        </div>
      </div>

      {/* ──────────── STEP 1 ──────────── */}
      {step === 1 && (
        <div className="card space-y-3">
          <h2 className="font-bold text-lg">1️⃣ Informations du local</h2>

          <div>
            <label className="label">📷 Photo façade</label>
            {photoPreview && <img src={photoPreview} alt="" className="w-full h-48 object-cover rounded-lg mb-2" />}
            <input type="file" accept="image/*" capture="environment" onChange={onPhotoChange} className="input" />
          </div>

          <div>
            <label className="label">Nom commercial *</label>
            <input className="input" value={form.nom_commercial} onChange={(e) => set('nom_commercial', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Gérant — Nom</label>
              <input className="input" value={form.nom_gerant} onChange={(e) => set('nom_gerant', e.target.value)} />
            </div>
            <div>
              <label className="label">Prénom</label>
              <input className="input" value={form.prenom_gerant} onChange={(e) => set('prenom_gerant', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">CIN</label>
              <input className="input" value={form.cin_gerant} onChange={(e) => set('cin_gerant', e.target.value)} inputMode="numeric" />
            </div>
            <div>
              <label className="label">Téléphone</label>
              <input className="input" value={form.telephone} onChange={(e) => set('telephone', e.target.value)} inputMode="tel" />
            </div>
          </div>

          <div>
            <label className="label">Propriétaire du local</label>
            <input className="input" value={form.nom_proprietaire} onChange={(e) => set('nom_proprietaire', e.target.value)} />
          </div>

          <div>
            <label className="label">Matricule fiscal</label>
            <input className="input" value={form.matricule_fiscal} onChange={(e) => set('matricule_fiscal', e.target.value)} />
          </div>

          <div>
            <label className="label">Activité</label>
            <select className="input" value={form.activite} onChange={(e) => set('activite', e.target.value)}>
              <option value="">— choisir —</option>
              {ACTIVITES.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Adresse</label>
            <input className="input" value={form.adresse} onChange={(e) => set('adresse', e.target.value)} />
          </div>

          <div>
            <label className="label">Zone</label>
            <input className="input" value={form.zone} onChange={(e) => set('zone', e.target.value)} />
          </div>

          <div>
            <label className="label">📍 Position GPS</label>
            <div className="flex gap-2 items-center">
              <button type="button" className="btn-ghost flex-1" onClick={captureGPS}>Capter la position</button>
              {form.latitude != null && (
                <span className="text-xs font-mono text-gray-600">{form.latitude.toFixed(5)}, {form.longitude.toFixed(5)}</span>
              )}
            </div>
          </div>

          <button className="btn-primary btn-lg w-full" onClick={() => setStep(2)} disabled={!form.nom_commercial}>
            Suivant →
          </button>
        </div>
      )}

      {/* ──────────── STEP 2 ──────────── */}
      {step === 2 && (
        <div className="card space-y-3">
          <h2 className="font-bold text-lg">2️⃣ Mesures</h2>

          <div>
            <label className="label">TCL — Superficie totale (m²)</label>
            <input className="input" type="number" inputMode="decimal" value={form.superficie_tcl}
                   onChange={(e) => set('superficie_tcl', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">OPVP — Longueur (m)</label>
              <input className="input" type="number" inputMode="decimal" value={form.opvp_longueur}
                     onChange={(e) => set('opvp_longueur', e.target.value)} />
            </div>
            <div>
              <label className="label">Largeur (m)</label>
              <input className="input" type="number" inputMode="decimal" value={form.opvp_largeur}
                     onChange={(e) => set('opvp_largeur', e.target.value)} />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="label mb-0">Enseignes / vitrines</label>
              <button type="button" className="text-brand-600 text-sm font-semibold" onClick={addTpItem}>
                + Ajouter
              </button>
            </div>
            {form.tp_items.length === 0 && (
              <p className="text-xs text-gray-400 italic">Aucune enseigne ajoutée</p>
            )}
            <div className="space-y-2">
              {form.tp_items.map((it, i) => (
                <div key={i} className="grid grid-cols-12 gap-1 items-end">
                  <select className="input col-span-4" value={it.type} onChange={(e) => updateTpItem(i, 'type', e.target.value)}>
                    {TP_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                  </select>
                  <input className="input col-span-3" placeholder="L m" inputMode="decimal" value={it.longueur}
                         onChange={(e) => updateTpItem(i, 'longueur', e.target.value)} />
                  <input className="input col-span-3" placeholder="l m" inputMode="decimal" value={it.largeur}
                         onChange={(e) => updateTpItem(i, 'largeur', e.target.value)} />
                  <button type="button" className="col-span-2 text-red-500 text-sm" onClick={() => removeTpItem(i)}>✕</button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button className="btn-ghost flex-1" onClick={() => setStep(1)}>← Retour</button>
            <button className="btn-primary flex-1" onClick={() => setStep(3)}>Suivant →</button>
          </div>
        </div>
      )}

      {/* ──────────── STEP 3 ──────────── */}
      {step === 3 && (
        <div className="card space-y-3">
          <h2 className="font-bold text-lg">3️⃣ Estimation automatique</h2>
          <div className="bg-brand-50 rounded-lg p-4 space-y-2 text-sm">
            <Row label="TCL estimé"  value={estimates.montant_tcl_estime} />
            <Row label="OPVP estimé" value={estimates.montant_opvp_estime} />
            <Row label="TP estimé"   value={estimates.montant_tp_estime} />
            <hr className="border-brand-200" />
            <div className="flex justify-between items-center pt-1">
              <span className="font-bold">TOTAL estimé</span>
              <span className="font-bold text-lg text-brand-700">{estimates.total.toFixed(3)} DT</span>
            </div>
          </div>

          <div className="text-xs text-gray-500 bg-gray-50 rounded p-2">
            Cette estimation est calculée offline d'après les barèmes municipaux synchronisés.
            Les montants définitifs seront validés lors de l'émission des titres de perception.
          </div>

          <div className="flex gap-2">
            <button className="btn-ghost flex-1" onClick={() => setStep(2)}>← Retour</button>
            <button className="btn-primary btn-lg flex-1" onClick={save}>💾 Sauvegarder</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-mono">{(Number(value) || 0).toFixed(3)} DT</span>
    </div>
  );
}
