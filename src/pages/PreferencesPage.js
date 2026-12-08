import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import ConfirmDialog from '../components/ConfirmDialog';
import Divider from '../components/Divider';
import PageNav, { BackLink } from '../components/PageNav';
import SelectField from '../components/SelectField';
import ZoneField from '../components/ZoneField';
import useAsync from '../hooks/useAsync';
import { PROPERTY_TYPES } from '../lib';
import { getPreferences, savePreferences } from '../services/preferences';

const ANY = ['', 'Cualquiera'];
const toOptions = (values) => [ANY, ...values.map((v) => [String(v), String(v)])];

const SELECTS = [
  { name: 'type', label: 'Tipo de propiedad', options: toOptions(PROPERTY_TYPES) },
  { name: 'zone', label: 'Zona de interés' }, // ZoneField
  { name: 'rooms', label: 'Habitaciones', options: toOptions([1, 2, 3, 4, 5]) },
  { name: 'baths', label: 'Baños', options: toOptions([1, 2, 3, 4]) },
];

const BUDGET = [
  { name: 'min', label: 'Presupuesto mínimo', placeholder: '$100.000' },
  { name: 'max', label: 'Presupuesto máximo', placeholder: '$1.000.000' },
];

const digits = (value) => value.replace(/\D/g, '');

// Preferencias guardadas (o null) → valores del formulario, todos como texto.
function toForm(p) {
  const text = (v) => (v == null ? '' : String(v));
  return {
    type: text(p?.type), zone: text(p?.zone), rooms: text(p?.rooms), baths: text(p?.baths),
    min: text(p?.budget[0]), max: text(p?.budget[1]),
  };
}

function PreferencesForm({ user, initial }) {
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? '/perfil'; // página desde la que se abrió
  const [form, setForm] = useState(() => toForm(initial));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const cancelConfirm = useCallback(() => setConfirming(false), []);
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  function handleSubmit(e) {
    e.preventDefault();
    const [min, max] = [Number(form.min) || null, Number(form.max) || null];
    if (min && max && min > max) return setError('El presupuesto mínimo no puede ser mayor que el máximo.');
    setError('');
    if (initial) setConfirming(true); // cambiar las existentes pide confirmación; guardarlas por primera vez no
    else save();
  }

  async function save() {
    setConfirming(false);
    const [min, max] = [Number(form.min) || null, Number(form.max) || null];
    setSaving(true);
    try {
      await savePreferences(user.id, {
        type: form.type, zone: form.zone, rooms: Number(form.rooms) || null, baths: Number(form.baths) || null,
        budget: [min, max],
      });
      navigate(from, { state: { notice: 'Tus preferencias se guardaron.' } });
    } catch {
      setError('No se pudieron guardar tus preferencias. Revisa tu conexión e intenta de nuevo.');
      setSaving(false);
    }
  }

  return (
    <form className="o-card o-form-card" onSubmit={handleSubmit} noValidate>
      <div className="o-form-card__grid">
        {SELECTS.map((f) => (f.name === 'zone' ? (
          <ZoneField key={f.name} id="pref-zone" label={f.label} value={form.zone} onChange={(v) => set('zone', v)} />
        ) : (
          <SelectField
            key={f.name}
            id={`pref-${f.name}`}
            label={f.label}
            options={f.options}
            value={form[f.name]}
            onChange={(v) => set(f.name, v)}
          />
        )))}
        {BUDGET.map((f) => (
          <div key={f.name} className="o-field">
            <label className="o-field__label" htmlFor={`pref-${f.name}`}>{f.label}</label>
            <input
              id={`pref-${f.name}`}
              className="o-field__input"
              inputMode="numeric"
              placeholder={f.placeholder}
              value={form[f.name] ? Number(form[f.name]).toLocaleString('de-DE') : ''}
              onChange={(e) => set(f.name, digits(e.target.value))}
            />
          </div>
        ))}
      </div>
      {error && <p className="o-form-card__error" role="alert">{error}</p>}
      <div className="o-form-card__actions">
        <BackLink className="o-btn o-btn--ghost" to="/perfil">Cancelar</BackLink>
        <button type="submit" className="o-btn o-btn--lime" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar preferencias'}
        </button>
      </div>
      {confirming && (
        <ConfirmDialog title="Guardar preferencias" confirmLabel="Guardar preferencias" onConfirm={save} onCancel={cancelConfirm}>
          ¿Seguro que quieres cambiar tus preferencias? Las recomendaciones se calcularán con los nuevos valores.
        </ConfirmDialog>
      )}
    </form>
  );
}

export default function PreferencesPage({ user }) {
  const prefs = useAsync(() => getPreferences(user.id), [user.id]);
  return (
    <div className="o-container o-page">
      <PageNav
        items={[{ label: 'Mi perfil', to: '/perfil' }, { label: 'Editar preferencias' }]}
        back={{ to: '/perfil', label: 'Volver a Mi perfil' }}
      />
      <div className="o-heading o-heading--spaced">
        <h1 className="o-title">Editar preferencias</h1>
        <Divider />
        <p className="o-heading__lead">Las usamos para recomendarte inmuebles. Deja en "Cualquiera" lo que no te importe.</p>
      </div>
      <AsyncView state={prefs}>{(initial) => <PreferencesForm user={user} initial={initial} />}</AsyncView>
    </div>
  );
}
