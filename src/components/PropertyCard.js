import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import useCardLink from '../hooks/useCardLink';
import { useFavorites } from '../hooks/useFavorites';
import { formatPrice } from '../lib';
import './PropertyCard.css';

// Orden en que se muestran las operaciones cuando un inmueble tiene varias.
// noun: cómo se nombra la operación en el título del detalle ("Casa en Alta Vista en Venta y Alquiler").
export const OPERATIONS = [
  { key: 'venta', label: 'En Venta', noun: 'Venta', mod: 'lime' },
  { key: 'alquiler', label: 'Alquiler', noun: 'Alquiler', mod: 'navy' },
];

// Menú "···" de la tarjeta del asesor. Se cierra al elegir, al tocar fuera o con Esc.
// Al elegir devuelve el foco al botón "···", para que el modal que se abra lo recupere al cerrarse.
function OptionsMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const menu = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => !menu.current?.contains(e.target) && !button.current.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current.focus();
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (action) => {
    setOpen(false);
    button.current.focus();
    action();
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className="o-icon-btn c-property-card__action c-property-card__action--menu"
        aria-label="Opciones"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="dots" size={14} />
      </button>
      {open && (
        <ul ref={menu} className="c-property-card__menu" role="menu">
          <li role="none"><button type="button" role="menuitem" onClick={() => choose(onEdit)}>Editar</button></li>
          <li role="none">
            <button type="button" role="menuitem" className="c-property-card__menu-danger" onClick={() => choose(onDelete)}>Desactivar</button>
          </li>
        </ul>
      )}
    </>
  );
}

function ContactInfo({ contact }) {
  return (
    <>
      <img className="c-property-card__avatar" src={contact.photo} alt="" />
      <div>
        <p className="c-property-card__contact-name">{contact.name}</p>
        <p className="c-property-card__contact-phone">{contact.phone}</p>
      </div>
    </>
  );
}

// showContact: tarjeta vista por prospecto/cliente (pie con contacto); sin él: tarjeta del asesor (menú ···).
// linkTo: ruta del detalle; con ella toda la tarjeta y "Ver Más" lo abren, y el pie de contacto abre el perfil del asesor.
// clientView: lo que solo usa el cliente (marcador para guardar y enlace al perfil público del asesor).
// onEdit / onDelete: acciones del menú "···" en la tarjeta del asesor.
export default function PropertyCard({ property, showContact = false, linkTo, clientView = true, onEdit, onDelete }) {
  const { state: linkState, onClick } = useCardLink(linkTo);
  const { enabled, has, toggle } = useFavorites();
  const saved = has(property.id);
  const ops = OPERATIONS.filter((op) => property.prices[op.key] != null);

  const stats = [
    { icon: 'ruler', value: property.area, unit: 'M²' },
    { icon: 'bed', value: property.rooms, unit: 'Hab.' },
    { icon: 'toilet', value: property.baths, unit: 'B.' },
  ];
  return (
    <article className={`o-card o-card--interactive c-property-card${linkTo ? ' c-property-card--link' : ''}`} onClick={onClick}>
      <div className="c-property-card__media">
        <img className="c-property-card__img" src={property.photo} alt={`${property.type} en ${property.location}`} />
        <div className="c-property-card__tags">
          {ops.map((op) => (
            <span key={op.key} className={`o-badge o-badge--plain o-badge--${op.mod}`}>{op.label}</span>
          ))}
        </div>
        {showContact ? clientView && enabled && (
          <button type="button" className="c-property-card__action" aria-label="Guardar" aria-pressed={saved} onClick={() => toggle(property.id, property.title ?? `${property.type} en ${property.zone}`)}>
            <img src={`/img/icons/bookmark${saved ? '-lime' : ''}.svg`} alt="" width="20" height="20" />
          </button>
        ) : onEdit && <OptionsMenu onEdit={onEdit} onDelete={onDelete} />}
      </div>

      <div className="c-property-card__body">
        <div className="c-property-card__head">
          {ops.map((op, i) => (
            <p key={op.key} className={`c-property-card__price${i > 0 ? ' c-property-card__price--secondary' : ''}`}>
              {formatPrice(property.prices[op.key])}
              {op.key === 'alquiler' && <small className="c-property-card__per">/mes</small>}
            </p>
          ))}
          <p className="c-property-card__type">{property.type}</p>
          <p className="c-property-card__location">
            <img className="c-property-card__icon" src="/img/icons/map-pin.svg" alt="" width="16" height="16" />
            <span className="c-property-card__location-text">{property.location}</span>
          </p>
          {linkTo ? (
            <Link className="o-btn o-btn--ghost o-btn--normal-case c-property-card__more" to={linkTo} state={linkState}>Ver Más</Link>
          ) : (
            <button type="button" className="o-btn o-btn--ghost o-btn--normal-case c-property-card__more">Ver Más</button>
          )}
        </div>

        <ul className="c-property-card__stats">
          {stats.filter((s) => s.value != null).map((s) => (
            <li key={s.icon} className="c-property-card__stat">
              <img className="c-property-card__icon" src={`/img/icons/${s.icon}.svg`} alt="" width="16" height="16" />
              <span>{s.value} <span className="c-property-card__unit">{s.unit}</span></span>
            </li>
          ))}
        </ul>

        {showContact && (
          <footer>
            {linkTo && clientView ? (
              <Link className="c-property-card__contact c-property-card__contact--link" to={`/asesores/${property.advisorId}`} state={linkState}>
                <ContactInfo contact={property.contact} />
              </Link>
            ) : (
              <div className="c-property-card__contact"><ContactInfo contact={property.contact} /></div>
            )}
          </footer>
        )}
      </div>
    </article>
  );
}
