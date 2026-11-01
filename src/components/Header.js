import { Link, NavLink } from 'react-router-dom';
import './Header.css';

export default function Header({ links = [] }) {
  return (
    <header className="c-header">
      <div className="o-container c-header__inner">
        <Link className="c-header__logo" to="/" aria-label="Atlantis, inicio">
          <svg className="c-header__logo-sail" viewBox="0 0 20 32" aria-hidden="true">
            <path d="M11 0 L11 26 L1 26 Z" fill="currentColor" />
            <path d="M13 6 L13 26 L19 26 Z" fill="currentColor" opacity=".6" />
            <path d="M0 29 Q10 33 20 29" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          tlantis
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

        <Link className="o-btn o-btn--lime c-header__cta" to="/login">
          Regístrate ahora
        </Link>
      </div>
    </header>
  );
}
