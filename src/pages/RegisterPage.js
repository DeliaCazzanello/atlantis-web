import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { register } from '../services/auth';
import './LoginPage.css'; // misma tarjeta que el inicio de sesión

const FIELDS = [
  { name: 'nombre', label: 'Nombre completo', type: 'text', autoComplete: 'name', placeholder: 'Jennifer Bloom', required: true },
  { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email', placeholder: 'correo@ejemplo.com', required: true },
  { name: 'telefono', label: 'Teléfono (opcional)', type: 'tel', autoComplete: 'tel', placeholder: '+58 414 000 0000' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password', placeholder: 'Mínimo 6 caracteres', required: true },
];

const MIN_PASSWORD = 6; // mínimo por defecto de Supabase Auth

// Validación en el navegador solo para avisar rápido; las reglas reales las aplica Supabase.
function validate(form) {
  const missing = FIELDS.find((f) => f.required && !form[f.name].trim());
  if (missing) return `Completa el campo "${missing.label}".`;
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Escribe un correo válido.';
  if (form.password.length < MIN_PASSWORD) return `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`;
  return '';
}

export default function RegisterPage({ onLogin }) {
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', password: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate(form);
    setError(problem);
    if (problem) return;
    setSending(true);
    try {
      const user = await register(form);
      if (user) return onLogin(user);
      setPendingEmail(form.email.trim()); // Supabase pide confirmar el correo antes de iniciar sesión
    } catch (err) {
      setError(err.userMessage ?? 'No se pudo crear la cuenta. Revisa tu conexión e intenta de nuevo.');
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
          <h1 className="o-title o-title--sm">Crear cuenta</h1>
          {pendingEmail ? (
            <>
              <p className="c-login__success" role="status">
                Te enviamos un correo a {pendingEmail}. Confírmalo para activar tu cuenta y luego inicia sesión.
              </p>
              <Link className="o-btn o-btn--lime o-btn--block c-login__switch" to="/login">Ir a iniciar sesión</Link>
            </>
          ) : (
            <>
              <p className="o-muted c-login__intro">Regístrate para guardar inmuebles y recibir recomendaciones.</p>
              <form className="o-stack" onSubmit={handleSubmit} noValidate>
                {FIELDS.map((f) => (
                  <div key={f.name} className="o-field">
                    <label className="o-field__label" htmlFor={`register-${f.name}`}>{f.label}</label>
                    <input
                      id={`register-${f.name}`}
                      type={f.type}
                      autoComplete={f.autoComplete}
                      className="o-field__input o-field__input--lg"
                      placeholder={f.placeholder}
                      value={form[f.name]}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      required={f.required}
                    />
                  </div>
                ))}
                {error && <p className="c-login__error" role="alert">{error}</p>}
                <button type="submit" className="o-btn o-btn--lime o-btn--block" disabled={sending}>
                  {sending ? 'Creando cuenta…' : 'Crear cuenta'}
                </button>
              </form>
              <p className="o-muted c-login__switch">
                ¿Ya tienes cuenta? <Link className="o-link o-link--plain" to="/login">Inicia sesión</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}
