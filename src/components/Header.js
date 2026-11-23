import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Icon from './Icon';
import './Header.css';

// Vidrio al salir del tope; se esconde al bajar y reaparece al subir.
function useScrollState() {
  const [state, setState] = useState({ scrolled: false, hidden: false });
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const scrolled = y > 8;
      const hidden = y > 120 && y > lastY;
      setState((prev) => (prev.scrolled === scrolled && prev.hidden === hidden ? prev : { scrolled, hidden }));
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return state;
}

// profileTo: perfil del usuario con sesión; reemplaza al "Regístrate ahora" del diseño público.
// onLogout: cierre de sesión rápido junto al perfil (el pie de página tiene otro).
export default function Header({ links = [], profileTo, onLogout }) {
  const { scrolled, hidden } = useScrollState();
  const mods = `${scrolled ? ' c-header--glass' : ''}${hidden ? ' c-header--hidden' : ''}`;
  return (
    <header className={`c-header${mods}`}>
      <div className="o-container c-header__inner">
        <Link className="c-header__logo" to="/">
          <img className="c-header__logo-img" src="/img/logo.png" alt="Atlantis, inicio" />
        </Link>

        <nav className="c-header__nav" aria-label="Principal">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `c-header__link${isActive ? ' c-header__link--active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="c-header__actions">
          {profileTo && (
            <NavLink
              className={({ isActive }) => `o-btn ${isActive ? 'o-btn--navy' : 'o-btn--ghost'}`}
              to={profileTo}
            >
              Mi perfil
            </NavLink>
          )}
          {!profileTo && (
            <>
              <Link className="o-btn o-btn--ghost" to="/login">Iniciar sesión</Link>
              <Link className="o-btn o-btn--lime" to="/registro">Regístrate ahora</Link>
            </>
          )}
          {onLogout && (
            <button type="button" className="o-btn o-btn--ghost c-header__logout" onClick={onLogout} aria-label="Cerrar sesión" title="Cerrar sesión">
              <Icon name="logout" size={16} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
