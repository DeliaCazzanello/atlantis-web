import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { login } from '../services/auth';
import './LoginPage.css';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      return onLogin(await login(email, password));
    } catch (err) {
      setError(err.userMessage ?? 'No se pudo iniciar sesión. Revisa tu conexión e intenta de nuevo.');
    }
    setSending(false);
  }

  return (
    <Layout minimal>
      <section className="o-card c-login">
        <div className="c-login__media">
          <img className="c-login__img" src="/img/house.jpg" alt="Casa en venta de Atlantis Bienes Raíces" />
        </div>

        <div className="c-login__body">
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
            <Link className="o-btn o-btn--ghost o-btn--block" to="/registro">Registrarse</Link>
          </form>
        </div>
      </section>
    </Layout>
  );
}
