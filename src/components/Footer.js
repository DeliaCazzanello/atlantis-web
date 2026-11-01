import { Link } from 'react-router-dom';
import './Footer.css';

const COPYRIGHT = 'Copyright © 2026. Atlantis Bienes Raíces y Servicios C.A. Todos los derechos reservados.';

export default function Footer({ onLogout, compact = false }) {
  if (compact) {
    return (
      <footer className="c-footer c-footer--compact">
        <p className="o-container c-footer__brand">Atlantis Bienes Raíces y Servicios C.A.</p>
        <p className="o-container c-footer__copy">{COPYRIGHT}</p>
      </footer>
    );
  }

  return (
    <footer className="c-footer">
      <div className="o-container c-footer__top">
        <p className="c-footer__brand">
          Atlantis Bienes Raíces
          <br />y Servicios C.A.
        </p>
        <div className="c-footer__cols">
          <nav className="c-footer__col" aria-label="Links rápidos">
            <h2 className="c-footer__heading">Links rápidos</h2>
            <Link className="c-footer__link" to="/inmuebles">Inmuebles</Link>
            <Link className="c-footer__link" to="/asesores">Asesores</Link>
            {onLogout && (
              <button type="button" className="c-footer__link" onClick={onLogout}>
                Cerrar sesión
              </button>
            )}
          </nav>
          <address className="c-footer__col c-footer__col--divided">
            <h2 className="c-footer__heading">Contáctanos</h2>
            <span className="o-icon-text c-footer__item"><img src="/img/icons/phone.svg" alt="" width="18" height="18" /> +58 999 5555</span>
            <span className="o-icon-text c-footer__item"><img src="/img/icons/mail.svg" alt="" width="18" height="18" /> atlantis@gmail.com</span>
            <span className="o-icon-text c-footer__item"><img src="/img/icons/at-sign.svg" alt="" width="18" height="18" /> @atlantis.pzo</span>
          </address>
        </div>
      </div>
      <p className="o-container c-footer__copy">{COPYRIGHT}</p>
    </footer>
  );
}
