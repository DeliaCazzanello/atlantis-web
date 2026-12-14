import { Link, NavLink, Outlet } from 'react-router-dom';
import Icon from './Icon';
import { initials } from '../lib';
import './Layout.css';

// Menú del gestor y del CEO (el CEO tiene además las acciones de Perfiles).
const NAV = [
  { label: 'Dashboard', to: '/gestor', icon: 'grid', end: true },
  { label: 'Inmuebles', to: '/gestor/inmuebles', icon: 'home' },
  { label: 'Perfiles', to: '/gestor/perfiles', icon: 'shield' },
];
export const ROLE_NAMES = { gestor: 'Gestor', ceo: 'CEO' };

// Misma estructura que el panel de atlantis-dashboard; la página va en <Outlet />.
export default function Layout({ user, onLogout }) {
  return (
    <div className="panel pc-shell">
      <aside className="pc-sidebar">
        <img className="pc-sidebar__logo" src="/img/logo.png" alt="Atlantis Bienes Raíces" />
        <nav className="pc-sidebar__nav" aria-label="Principal">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="pc-sidebar__link">
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="pc-sidebar__logout" onClick={onLogout}>
          <Icon name="logout" size={18} />
          <span>Cerrar sesión</span>
        </button>
      </aside>

      <div className="pc-shell__main">
        <header className="pc-topbar">
          <p className="pc-topbar__hello">Hola, <strong>{user.name.split(' ')[0]}</strong> 👋</p>
          <Link className="pc-topbar__user" to="/gestor/perfil" aria-label={`Editar perfil de ${user.name}`}>
            {user.photo
              ? <img className="pc-topbar__avatar pc-topbar__avatar--photo" src={user.photo} alt="" />
              : <span className="pc-topbar__avatar" aria-hidden="true">{initials(user.name)}</span>}
            <span className="pc-topbar__meta">
              <strong>{user.name}</strong>
              <span>{ROLE_NAMES[user.role]}</span>
            </span>
            <Icon name="edit" size={14} />
          </Link>
        </header>
        <main className="pc-shell__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
