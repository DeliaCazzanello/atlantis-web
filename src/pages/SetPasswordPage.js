import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { HOME } from '../lib';
import { setPassword } from '../services/auth';
import './LoginPage.css';

// Destino del correo de invitación (redirectTo de inviteUser): la persona elige su contraseña y entra a su módulo.
export default function SetPasswordPage({ user }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = (form.password.length < 6 && 'Usa al menos 6 caracteres.')
      || (form.password !== form.confirm && 'Las contraseñas no coinciden.') || '';
    setError(problem);
    if (problem) return;
    setSending(true);
    try {
      await setPassword(form.password);
      navigate(HOME[user.role], { replace: true });
    } catch (err) {
      setError(err.userMessage ?? 'No se pudo guardar la contraseña. Revisa tu conexión e intenta de nuevo.');
      setSending(false);
    }
  }

  return (
    <Layout minimal>
      <section className="o-card c-login">
        <div className="c-login__media">
          <img className="c-login__img" src="/img/house.jpg" alt="Casa en venta de Atlantis Bienes Raíces" />
        </div>

        <div className="c-login__body">
          <h1 className="o-title o-title--sm">Crea tu contraseña</h1>
          <p className="o-muted c-login__intro">Hola, {user.name.split(' ')[0]}. Con ella entrarás a tu módulo desde ahora.</p>

          <form className="o-stack" onSubmit={handleSubmit} noValidate>
            <div className="o-field">
              <label className="o-field__label" htmlFor="password-new">Contraseña</label>
              <input id="password-new" type="password" autoComplete="new-password" className="o-field__input o-field__input--lg" value={form.password} onChange={set('password')} />
            </div>
            <div className="o-field">
              <label className="o-field__label" htmlFor="password-confirm">Repite la contraseña</label>
              <input id="password-confirm" type="password" autoComplete="new-password" className="o-field__input o-field__input--lg" value={form.confirm} onChange={set('confirm')} />
            </div>
            {error && <p className="c-login__error" role="alert">{error}</p>}
            <button type="submit" className="o-btn o-btn--lime o-btn--block" disabled={sending}>
              {sending ? 'Guardando…' : 'Guardar y entrar'}
            </button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
