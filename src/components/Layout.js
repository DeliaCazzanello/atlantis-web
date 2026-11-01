import { Link, Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './Layout.css';

// Como ruta padre renderiza la página hija en <Outlet />; el login la pasa como children.
// minimal: sin navbar, contenido centrado y footer compacto (pantallas de acceso).
// bleed: sin contenedor ni padding, la página arma sus propias secciones (portadas con hero).
export default function Layout({ links, profileTo, onLogout, minimal = false, bleed = false, children }) {
  const content = children ?? <Outlet />;
  const mod = (minimal && ' c-page__main--centered') || (bleed && ' c-page__main--bleed') || '';
  return (
    <div className="c-page">
      {!minimal && <Header links={links} profileTo={profileTo} onLogout={onLogout} />}
      <main className={`c-page__main${mod}`}>
        {bleed ? content : <div className="o-container">{content}</div>}
      </main>
      <Footer onLogout={onLogout} compact={minimal} />
    </div>
  );
}

export function Breadcrumb({ items }) {
  return (
    <p className="c-page__breadcrumb">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 && ' / '}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <strong>{item.label}</strong>}
        </span>
      ))}
    </p>
  );
}
