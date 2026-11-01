import { useState } from 'react';
import Layout from '../components/Layout';
import { login, DEMO_CREDENTIALS } from '../services/auth';
import './LoginPage.css';

const ROLE_LABEL = { asesor: 'Asesor', cliente: 'Cliente' };

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    try {
      const user = await login(email, password);
      if (user) return onLogin(user);
      setError('Correo o contraseña incorrectos.');
    } catch {
      setError('No se pudo iniciar sesión. Intenta de nuevo.');
    }
    setSending(false);
  }

  return (
    <Layout centered>
      <section className="o-card c-login">
        <h1 className="o-title o-title--sm">Iniciar sesión</h1>
        <p className="o-muted c-login__intro">Ingresa con tu cuenta para acceder a tu módulo.</p>

        <form className="o-stack" onSubmit={handleSubmit} noValidate>
          <div className="o-field">
            <label className="o-field__label" htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              className="o-field__input o-field__input--lg"
              placeholder="correo@atlantis.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="o-field">
            <label className="o-field__label" htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="o-field__input o-field__input--lg"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="c-login__error" role="alert">{error}</p>}
          <button type="submit" className="o-btn o-btn--lime o-btn--block" disabled={sending}>
            {sending ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <div className="c-login__demo">
          <h2 className="c-login__demo-title">Credenciales de prueba</h2>
          {DEMO_CREDENTIALS.map((u) => (
            <button
              key={u.email}
              type="button"
              className="c-login__demo-item"
              onClick={() => { setEmail(u.email); setPassword(u.password); setError(''); }}
            >
              <span className="o-badge o-badge--navy">{ROLE_LABEL[u.role]}</span>
              <span>{u.email} / {u.password}</span>
            </button>
          ))}
        </div>
      </section>
    </Layout>
  );
}
