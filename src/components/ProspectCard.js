import Icon from './Icon';
import { scoreLevel, formatPrice } from '../lib';
import './ProspectCard.css';

// Tarjeta lateral del perfil del prospecto.
export default function ProspectCard({ prospect }) {
  const level = scoreLevel(prospect.score);
  const { type, rooms, zone, baths, budget } = prospect.preferences;
  return (
    <aside className="o-card c-prospect-card">
      <div className="c-prospect-card__header">
        <img className="c-prospect-card__avatar" src={prospect.photo} alt="" />
        <h2 className="c-prospect-card__name">{prospect.name}</h2>
        <span className={`o-badge o-badge--plain o-badge--${level.mod}`}>
          {prospect.score} ptos - {level.label}
        </span>
      </div>

      <ul className="c-prospect-card__contact">
        <li className="o-icon-text"><Icon name="phone" size={16} /> {prospect.phone}</li>
        <li className="o-icon-text"><Icon name="mail" size={16} /> {prospect.email}</li>
      </ul>

      <h3 className="c-prospect-card__label">Preferencias</h3>
      <div className="o-chip-group o-chip-group--2col">
        <span className="o-chip">{type}</span>
        <span className="o-chip">{rooms} Hab.</span>
        <span className="o-chip">{zone}</span>
        <span className="o-chip">{baths} Baños</span>
      </div>

      <h3 className="c-prospect-card__label">Presupuesto:</h3>
      <span className="o-chip">{formatPrice(budget[0])} - {formatPrice(budget[1])}</span>
    </aside>
  );
}
