import { Link } from 'react-router-dom';
import useCardLink from '../hooks/useCardLink';
import { scoreLevel } from '../lib';
import './ProspectRow.css';

// Toda la tarjeta y "Ver más" abren el perfil del prospecto.
export default function ProspectRow({ prospect }) {
  const linkTo = `/prospectos/${prospect.id}`;
  const { state, onClick } = useCardLink(linkTo);
  const level = scoreLevel(prospect.score);
  const { type, rooms, zone, baths } = prospect.preferences;
  return (
    <article className="o-card o-card--interactive c-prospect-row" onClick={onClick}>
      <div className="c-prospect-row__person">
        <img className="c-prospect-row__avatar" src={prospect.photo} alt="" />
        <div>
          <h2 className="c-prospect-row__name">{prospect.name}</h2>
          <p className="c-prospect-row__meta">{prospect.email}</p>
          <p className="c-prospect-row__meta">{prospect.phone}</p>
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
        <img src="/img/icons/bookmark-lime.svg" alt="" width="22" height="22" />
        {prospect.saved.length} Guardados
      </p>

      <Link className="o-btn o-btn--ghost" to={linkTo} state={state}>Ver más</Link>
    </article>
  );
}
