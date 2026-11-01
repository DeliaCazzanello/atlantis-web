import './MatchCard.css';

export default function MatchCard({ match }) {
  const mod = match.percent >= 80 ? 'success' : 'warning';
  return (
    <article className="o-card o-card--interactive c-match-card">
      <img className="c-match-card__img" src={match.photo} alt={match.title} />
      <div className="c-match-card__info">
        <h3 className="c-match-card__title">{match.title}</h3>
        <p className="o-muted">{match.specs}</p>
        <p className="c-match-card__matches">
          <span className="o-muted">Coincide en: </span>
          <strong>{match.matches.join(', ')}</strong>
        </p>
      </div>
      <div className="c-match-card__aside">
        <span className={`o-badge o-badge--${mod}`}>{match.percent}% de coincidencia</span>
        <button type="button" className="o-link">Ver detalles del inmueble</button>
      </div>
    </article>
  );
}
