import { Link } from 'react-router-dom';
import Icon from './Icon';
import { scoreLevel } from '../lib';
import './ProspectRow.css';

export default function ProspectRow({ prospect }) {
  const level = scoreLevel(prospect.score);
  const { type, rooms, zone, baths } = prospect.preferences;
  return (
    <article className="o-card c-prospect-row">
      <div className="c-prospect-row__person">
        <img className="o-avatar o-avatar--sm" src={prospect.photo} alt="" />
        <div>
          <h2 className="c-prospect-row__name">{prospect.name}</h2>
          <p className="o-muted c-prospect-row__meta">{prospect.email}</p>
          <p className="o-muted c-prospect-row__meta">{prospect.phone}</p>
        </div>
      </div>

      <p className={`c-prospect-row__score c-prospect-row__score--${level.mod}`}>
        <span className="c-prospect-row__points">{prospect.score}</span>
        {level.label}
      </p>

      <div className="o-chip-group o-chip-group--2col">
        <span className="o-chip">{type}</span>
        <span className="o-chip">{rooms} Hab.</span>
        <span className="o-chip">{zone}</span>
        <span className="o-chip">{baths} Baños</span>
      </div>

      <p className="c-prospect-row__saved">
        <span className="c-prospect-row__saved-icon"><Icon name="bookmark" size={18} filled /></span>
        {prospect.saved.length} Guardados
      </p>

      <Link className="o-link" to={`/prospectos/${prospect.id}`}>Ver más</Link>
    </article>
  );
}
