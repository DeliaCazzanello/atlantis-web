import { Link } from 'react-router-dom';
import Icon from './Icon';
import './ProfileCard.css';

// link: el dato es un enlace y se muestra con ese texto (el WhatsApp del asesor es un enlace wa.me).
const CONTACT_LINES = [
  { key: 'phone', icon: 'phone', label: 'Teléfono' },
  { key: 'whatsapp', icon: 'whatsapp', label: 'WhatsApp', link: 'Escribir por WhatsApp' },
  { key: 'email', icon: 'mail', label: 'Correo' },
];

// Tarjeta de perfil (asesor o cliente). title: cargo, opcional. editTo: ruta para editarlo (perfil propio), en el botón "···".
// Sin photo muestra un avatar con ícono; las líneas de contacto vacías no se muestran.
export default function ProfileCard({ person, editTo }) {
  return (
    <section className="o-card c-profile-card">
      {person.photo ? (
        <img className="o-avatar o-avatar--lg" src={person.photo} alt={person.name} />
      ) : (
        <span className="o-avatar o-avatar--lg c-profile-card__placeholder" aria-hidden="true">
          <Icon name="user" size={56} strokeWidth={1.5} />
        </span>
      )}
      <div className="c-profile-card__info">
        <h1 className="c-profile-card__name">{person.name}</h1>
        {person.title && <p className="c-profile-card__role">{person.title}</p>}
        {CONTACT_LINES.filter((l) => person[l.key]).map((l) => (
          <p key={l.key} className="o-icon-text c-profile-card__line">
            <Icon name={l.icon} size={18} />
            {l.link
              ? <a className="c-profile-card__link" href={person[l.key]} target="_blank" rel="noopener noreferrer">{l.link}</a>
              : <><span className="u-sr-only">{l.label}: </span>{person[l.key]}</>}
          </p>
        ))}
      </div>
      {editTo && (
        <Link className="o-icon-btn c-profile-card__menu" to={editTo} aria-label="Editar perfil" title="Editar perfil">
          <Icon name="dots" size={14} />
        </Link>
      )}
    </section>
  );
}
