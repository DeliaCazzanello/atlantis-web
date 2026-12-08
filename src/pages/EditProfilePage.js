import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import ConfirmDialog from '../components/ConfirmDialog';
import Divider from '../components/Divider';
import Icon from '../components/Icon';
import PageNav, { BackLink } from '../components/PageNav';
import useAsync from '../hooks/useAsync';
import { changePassword } from '../services/auth';
import './EditProfilePage.css';
import { getMyProfile, removeMyPhoto, requestEmailChange, updateMyPhoto, updateMyProfile } from '../services/users';

const MIN_PASSWORD = 6; // mínimo por defecto de Supabase Auth

const PASSWORD_FIELDS = [
  { name: 'current', label: 'Contraseña actual', autoComplete: 'current-password' },
  { name: 'next', label: 'Nueva contraseña', autoComplete: 'new-password', placeholder: 'Mínimo 6 caracteres' },
  { name: 'confirm', label: 'Repite la nueva contraseña', autoComplete: 'new-password' },
];

function validatePassword(form) {
  if (!form.current) return 'Escribe tu contraseña actual.';
  if (form.next.length < MIN_PASSWORD) return `La nueva contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`;
  if (form.next !== form.confirm) return 'Las contraseñas nuevas no coinciden.';
  if (form.next === form.current) return 'La nueva contraseña debe ser distinta de la actual.';
  return '';
}

// Formulario aparte del de datos: se envía solo y no toca nombre, teléfono ni correo.
function ChangePasswordForm({ email, profilePath }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const cancelConfirm = useCallback(() => setConfirming(false), []);

  function handleSubmit(e) {
    e.preventDefault();
    const problem = validatePassword(form);
    setError(problem);
    if (!problem) setConfirming(true);
  }

  async function save() {
    setConfirming(false);
    setSaving(true);
    try {
      await changePassword(email, form.current, form.next);
      navigate(profilePath, { state: { notice: 'Tu contraseña se cambió.' } });
    } catch (err) {
      setError(err.userMessage ?? 'No se pudo cambiar la contraseña. Revisa tu conexión e intenta de nuevo.');
      setSaving(false);
    }
  }

  return (
    <form className="o-card o-form-card" onSubmit={handleSubmit} noValidate aria-labelledby="password-title">
      <h2 id="password-title" className="o-form-card__title">Cambiar contraseña</h2>
      <div className="o-form-card__grid">
        {PASSWORD_FIELDS.map((f) => (
          <div key={f.name} className="o-field">
            <label className="o-field__label" htmlFor={`password-${f.name}`}>{f.label}</label>
            <input
              id={`password-${f.name}`}
              type="password"
              autoComplete={f.autoComplete}
              className="o-field__input"
              placeholder={f.placeholder}
              value={form[f.name]}
              onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
            />
          </div>
        ))}
      </div>
      {error && <p className="o-form-card__error" role="alert">{error}</p>}
      <div className="o-form-card__actions">
        <button type="submit" className="o-btn o-btn--navy" disabled={saving}>
          {saving ? 'Cambiando…' : 'Cambiar contraseña'}
        </button>
      </div>
      {confirming && (
        <ConfirmDialog title="Cambiar contraseña" confirmLabel="Cambiar contraseña" onConfirm={save} onCancel={cancelConfirm}>
          ¿Seguro que quieres cambiar tu contraseña?
        </ConfirmDialog>
      )}
    </form>
  );
}

// Foto de perfil: se reduce en el navegador y se guarda al elegirla (no depende del botón "Guardar cambios").
function PhotoForm({ userId, initialPhoto }) {
  const input = useRef(null);
  const [photo, setPhoto] = useState(initialPhoto);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: '', error: false });

  async function run(action, success) {
    setBusy(true);
    setMessage({ text: '', error: false });
    try {
      setPhoto(await action());
      setMessage({ text: success, error: false });
    } catch (err) {
      setMessage({ text: err.userMessage ?? 'No se pudo guardar la foto. Revisa tu conexión e intenta de nuevo.', error: true });
    }
    setBusy(false);
  }

  function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = ''; // permite elegir de nuevo la misma imagen
    if (file) run(() => updateMyPhoto(userId, file, photo), 'Tu foto se actualizó.');
  }

  return (
    <section className="o-card o-form-card" aria-labelledby="photo-title">
      <h2 id="photo-title" className="o-form-card__title">Foto de perfil</h2>
      <div className="c-profile-photo">
        {photo
          ? <img className="o-avatar o-avatar--md" src={photo} alt="Tu foto de perfil" />
          : <span className="o-avatar o-avatar--md c-profile-photo__placeholder" aria-hidden="true"><Icon name="user" size={40} strokeWidth={1.5} /></span>}
        <div className="c-profile-photo__actions">
          <input ref={input} id="profile-photo" type="file" accept="image/*" className="u-sr-only" onChange={handleFile} disabled={busy} />
          <label htmlFor="profile-photo" className="o-btn o-btn--ghost" aria-disabled={busy}>
            {busy ? 'Subiendo…' : (photo ? 'Cambiar foto' : 'Subir foto')}
          </label>
          {photo && (
            <button type="button" className="o-btn o-btn--ghost" disabled={busy} onClick={() => run(async () => { await removeMyPhoto(userId, photo); return null; }, 'Se quitó tu foto.')}>
              Quitar foto
            </button>
          )}
        </div>
      </div>
      <p className="o-form-card__hint">Se ajusta sola a un cuadrado pequeño para que cargue rápido. Puedes elegir cualquier imagen JPG, PNG o WebP.</p>
      {message.text && <p className={message.error ? 'o-form-card__error' : 'o-form-card__hint'} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
    </section>
  );
}

const PHONE = /^\+?[\d\s()-]{7,20}$/;
// El WhatsApp del asesor se guarda como enlace para abrir el chat directo (wa.me o whatsapp.com).
// Mismo formato que el panel de asesores (atlantis-dashboard), que comparte la columna usuario.whatsapp.
const WHATSAPP_LINK = /^https:\/\/(wa\.me|(api\.)?whatsapp\.com)\/\S+$/i;

const FIELDS = [
  { name: 'name', label: 'Nombre completo', type: 'text', autoComplete: 'name' },
  { name: 'phone', label: 'Teléfono (opcional)', type: 'tel', autoComplete: 'tel', placeholder: '+58 414 000 0000' },
  // WhatsApp es un dato de contacto de asesores; los clientes no lo tienen.
  { name: 'whatsapp', label: 'Enlace de WhatsApp (opcional)', type: 'url', autoComplete: 'off', placeholder: 'https://wa.me/584140000000', advisorOnly: true },
  { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email' },
];

// Validación en el navegador solo para avisar rápido; la base y Supabase Auth aplican las reglas reales.
function validate(form) {
  if (!form.name.trim()) return 'Escribe tu nombre.';
  if (form.phone.trim() && !PHONE.test(form.phone.trim())) return 'Escribe un teléfono válido, por ejemplo +58 414 000 0000.';
  if (form.whatsapp?.trim() && !WHATSAPP_LINK.test(form.whatsapp.trim())) return 'Escribe un enlace de WhatsApp válido, por ejemplo https://wa.me/584140000000.';
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Escribe un correo válido.';
  return '';
}

function EditProfileForm({ user, profile, onUserChange, profilePath }) {
  const navigate = useNavigate();
  const isAdvisor = user.role === 'asesor';
  const fields = FIELDS.filter((f) => !f.advisorOnly || isAdvisor);
  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone ?? '',
    email: profile.email,
    ...(isAdvisor && { whatsapp: profile.whatsapp ?? '' }),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const cancelConfirm = useCallback(() => setConfirming(false), []);
  const emailChanged = form.email.trim().toLowerCase() !== profile.email.toLowerCase();

  function handleSubmit(e) {
    e.preventDefault();
    const problem = validate(form);
    setError(problem);
    if (!problem) setConfirming(true);
  }

  async function save() {
    setConfirming(false);
    setSaving(true);
    try {
      // Primero el correo: si ya está en uso, no se guarda nada a medias.
      if (emailChanged) await requestEmailChange(form.email);
      const updated = await updateMyProfile(user.id, form);
      onUserChange({ ...user, name: updated.name });
      navigate(profilePath, {
        state: {
          notice: emailChanged
            // Con "Secure email change" (activo por defecto en Supabase) llega un enlace a cada correo.
            ? `Tu perfil se actualizó. Para cambiar tu correo a ${form.email.trim()}, confirma el enlace que te enviamos a esa dirección y también el que llegó a tu correo actual.`
            : 'Tu perfil se actualizó.',
        },
      });
    } catch (err) {
      setError(err.userMessage ?? 'No se pudieron guardar los cambios. Revisa tu conexión e intenta de nuevo.');
      setSaving(false);
    }
  }

  return (
    <form className="o-card o-form-card" onSubmit={handleSubmit} noValidate aria-labelledby="data-title">
      <h2 id="data-title" className="o-form-card__title">Tus datos</h2>
      <div className="o-form-card__grid">
        {fields.map((f) => (
          <div key={f.name} className="o-field">
            <label className="o-field__label" htmlFor={`profile-${f.name}`}>{f.label}</label>
            <input
              id={`profile-${f.name}`}
              type={f.type}
              autoComplete={f.autoComplete}
              className="o-field__input"
              placeholder={f.placeholder}
              value={form[f.name]}
              onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <p className="o-form-card__hint">
        Si cambias tu correo, te enviaremos un enlace de confirmación a tu correo actual y otro al nuevo. El cambio se aplica cuando confirmes ambos; mientras tanto sigues entrando con el actual.
      </p>
      {error && <p className="o-form-card__error" role="alert">{error}</p>}
      <div className="o-form-card__actions">
        <BackLink className="o-btn o-btn--ghost" to={profilePath}>Cancelar</BackLink>
        <button type="submit" className="o-btn o-btn--lime" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
      {confirming && (
        <ConfirmDialog title="Guardar cambios" confirmLabel="Guardar cambios" onConfirm={save} onCancel={cancelConfirm}>
          ¿Seguro que quieres guardar los cambios de tu información de contacto?
          {emailChanged && <> Tu correo cambiará a <strong>{form.email.trim()}</strong> una vez que confirmes los enlaces que te enviaremos.</>}
        </ConfirmDialog>
      )}
    </form>
  );
}

// profilePath: perfil al que se vuelve (cliente: /perfil, asesor: /mis-inmuebles).
export default function EditProfilePage({ user, onUserChange, profilePath }) {
  const profile = useAsync(() => getMyProfile(user.id), [user.id]);
  return (
    <div className="o-container o-page">
      <PageNav
        items={[{ label: 'Mi perfil', to: profilePath }, { label: 'Editar perfil' }]}
        back={{ to: profilePath, label: 'Volver a Mi perfil' }}
      />
      <div className="o-heading o-heading--spaced">
        <h1 className="o-title">Editar perfil</h1>
        <Divider />
      </div>
      <AsyncView state={profile}>
        {(p) => (
          <div className="o-stack o-stack--loose">
            {['cliente', 'asesor'].includes(user.role) && <PhotoForm userId={user.id} initialPhoto={p.photo} />}
            <EditProfileForm user={user} profile={p} onUserChange={onUserChange} profilePath={profilePath} />
            {/* El correo con el que se inicia sesión es el de Auth, no el que se esté editando arriba. */}
            <ChangePasswordForm email={p.email} profilePath={profilePath} />
          </div>
        )}
      </AsyncView>
    </div>
  );
}
