import Icon from './Icon';
import { formatPrice } from '../lib';
import './PropertyCard.css';

const OPERATION = {
  alquiler: { label: 'Alquiler', mod: 'navy' },
  venta: { label: 'En Venta', mod: 'success' },
};

// showContact: tarjeta vista por prospecto/cliente (pie con contacto); sin él: tarjeta del asesor (menú ···).
export default function PropertyCard({ property, showContact = false }) {
  const op = OPERATION[property.operation];
  return (
    <article className="o-card c-property-card">
      <div className="c-property-card__media">
        <img className="c-property-card__img" src={property.photo} alt={`${property.type} en ${property.location}`} />
        <span className={`o-badge o-badge--${op.mod} c-property-card__tag`}>{op.label}</span>
        <button type="button" className="o-icon-btn c-property-card__action" aria-label="Opciones">
          <Icon name={showContact ? 'bookmark' : 'dots'} size={14} />
        </button>
      </div>

      <div className="c-property-card__body">
        <div className="c-property-card__head">
          <p className="c-property-card__price">
            {formatPrice(property.price)}
            {property.operation === 'alquiler' && <small className="c-property-card__per">/mes</small>}
          </p>
          <button type="button" className="o-link o-link--plain">Ver Más</button>
        </div>
        <p className="c-property-card__type">{property.type}</p>
        <p className="o-icon-text o-muted c-property-card__location">
          <Icon name="pin" size={12} /> {property.location}
        </p>
        <ul className="c-property-card__stats">
          <li className="o-icon-text"><Icon name="area" size={12} /> {property.area} M²</li>
          <li className="o-icon-text"><Icon name="bed" size={12} /> {property.rooms} Hab.</li>
          <li className="o-icon-text"><Icon name="bath" size={12} /> {property.baths} B.</li>
        </ul>
      </div>

      {showContact && (
        <footer className="c-property-card__contact">
          <img className="o-avatar o-avatar--xs" src={property.contact.photo} alt="" />
          <div>
            <p className="c-property-card__contact-name">{property.contact.name}</p>
            <p className="o-muted c-property-card__contact-phone">{property.contact.phone}</p>
          </div>
        </footer>
      )}
    </article>
  );
}
