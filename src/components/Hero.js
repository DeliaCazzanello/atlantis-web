import Divider from './Divider';
import './Hero.css';

// Portada con foto: textos arriba (mismo margen en todas las páginas) y children debajo, p. ej. la búsqueda.
// El divisor y el párrafo solo aparecen si hay lead.
export default function Hero({ image = '/img/hero.jpg', eyebrow, title, lead, children }) {
  return (
    <section className="c-hero" style={{ '--hero-image': `url(${image})` }}>
      <div className="o-container c-hero__inner">
        <div className="c-hero__text">
          {eyebrow && <p className="o-eyebrow">{eyebrow}</p>}
          <h1 className="c-hero__title">{title}</h1>
          {lead && (
            <>
              <Divider />
              <p className="c-hero__lead">{lead}</p>
            </>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
