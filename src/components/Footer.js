import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer({ onLogout }) {
  return (
    <footer className="c-footer">
      <div className="o-container c-footer__top">
        <p className="c-footer__brand">
          Atlantis Bienes Raíces
          <br />y Servicios C.A.
        </p>
        <nav className="c-footer__links" aria-label="Links rápidos">
          <h2 className="c-footer__heading">Links rápidos</h2>
          <Link className="c-footer__link" to="/">Inmuebles</Link>
          <Link className="c-footer__link" to="/">Asesores</Link>
          {onLogout && (
            <button type="button" className="c-footer__link" onClick={onLogout}>
              Cerrar sesión
            </button>
          )}
        </nav>
      </div>
      <p className="o-container c-footer__copy">
        Copyright © 2026. Atlantis Bienes Raíces y Servicios C.A. Todos los derechos reservados.
      </p>
    </footer>
  );
}
