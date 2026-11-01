import { Link, Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './Layout.css';

// Como ruta padre renderiza la página hija en <Outlet />; el login la pasa como children.
export default function Layout({ links, onLogout, centered = false, children }) {
  return (
    <div className="c-page">
      <Header links={links} />
      <main className={`c-page__main${centered ? ' c-page__main--centered' : ''}`}>
        <div className="o-container">{children ?? <Outlet />}</div>
      </main>
      <Footer onLogout={onLogout} />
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
