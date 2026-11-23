import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Divider from './Divider';
import Icon from './Icon';
import './Modal.css';

const open = []; // modales abiertos: Esc cierra solo el de encima

const FOCUSABLE = 'input, select, textarea, button, a[href], [tabindex]:not([tabindex="-1"])';

// Ventana modal accesible: cierra con Esc, con la ✕ o tocando fuera; bloquea el scroll del fondo;
// lleva el foco al primer campo y al cerrar lo devuelve a donde estaba (el botón que la abrió).
export default function Modal({ title, onClose, children }) {
  const panel = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // El primer elemento es la ✕; se enfoca el primer campo del contenido.
    const focusables = panel.current.querySelectorAll(FOCUSABLE);
    (focusables[1] ?? focusables[0])?.focus();
    const me = {};
    open.push(me);
    const onKey = (e) => e.key === 'Escape' && open[open.length - 1] === me && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      open.splice(open.indexOf(me), 1);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);

  // En el body: el panel tiene backdrop-filter y un modal anidado quedaría posicionado respecto a él.
  return createPortal(
    <div className="c-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} className="c-modal__panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="c-modal__head">
          <div className="o-heading">
            <h2 id={titleId} className="c-modal__title">{title}</h2>
            <Divider />
          </div>
          <button type="button" className="o-icon-btn c-modal__close" onClick={onClose} aria-label="Cerrar">
            <Icon name="close" size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
