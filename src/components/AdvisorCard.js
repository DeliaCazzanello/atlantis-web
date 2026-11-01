import Icon from './Icon';
import './AdvisorCard.css';

export default function AdvisorCard({ advisor }) {
  return (
    <section className="o-card c-advisor-card">
      <img className="o-avatar o-avatar--lg" src={advisor.photo} alt={advisor.name} />
      <div className="c-advisor-card__info">
        <h1 className="o-title">{advisor.name}</h1>
        <p className="c-advisor-card__role">{advisor.title}</p>
        <p className="o-icon-text"><Icon name="phone" size={14} /> {advisor.phone}</p>
        <p className="o-icon-text"><Icon name="mail" size={14} /> {advisor.email}</p>
      </div>
      <button type="button" className="o-icon-btn c-advisor-card__menu" aria-label="Opciones del perfil">
        <Icon name="dots" size={14} />
      </button>
    </section>
  );
}
