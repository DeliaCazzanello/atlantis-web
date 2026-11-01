import { Link } from 'react-router-dom';
import useCardLink from '../hooks/useCardLink';
import './AdvisorTile.css';

// Toda la tarjeta y "Ver Más" abren el perfil público del asesor.
export default function AdvisorTile({ advisor }) {
  const linkTo = `/asesores/${advisor.id}`;
  const { state, onClick } = useCardLink(linkTo);
  return (
    <article className="o-card o-card--interactive c-advisor-tile" onClick={onClick}>
      <img className="c-advisor-tile__img" src={advisor.photo} alt={advisor.name} />
      <div className="c-advisor-tile__body">
        <div>
          <h3 className="c-advisor-tile__name">{advisor.name}</h3>
          <p className="o-muted c-advisor-tile__role">{advisor.role}</p>
        </div>
        <Link className="o-btn o-btn--ghost o-btn--normal-case" to={linkTo} state={state}>Ver Más</Link>
      </div>
    </article>
  );
}
