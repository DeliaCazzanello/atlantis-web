import { Link, useLocation, useParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import Gallery from '../components/Gallery';
import PageNav from '../components/PageNav';
import PropertyCard, { OPERATIONS } from '../components/PropertyCard';
import useAsync from '../hooks/useAsync';
import { useFavorites } from '../hooks/useFavorites';
import { formatPrice } from '../lib';
import { getProperty, getSimilarProperties } from '../services/properties';
import './PropertyPage.css';

// "Clientes que guardaron este inmueble también guardaron…": es un extra, si falla o no hay datos no se muestra.
function Related({ id }) {
  const similar = useAsync(() => getSimilarProperties([id]), [id]);
  if (!similar.data?.length) return null;
  return (
    <section className="c-property-page__related" aria-labelledby="related-title">
      <h2 id="related-title" className="c-property-page__subtitle">También te puede interesar</h2>
      <p className="o-muted">Clientes que guardaron este inmueble también guardaron:</p>
      <div className="o-grid o-grid--4 o-grid--loose">
        {similar.data.map((s) => <PropertyCard key={s.id} property={s} showContact linkTo={`/inmuebles/${s.id}`} />)}
      </div>
    </section>
  );
}

function PropertyDetail({ property: p, clientView }) {
  const { enabled, has, toggle } = useFavorites();
  const saved = has(p.id);
  const ops = OPERATIONS.filter((op) => p.prices[op.key] != null);
  const stats = [
    { icon: 'ruler', value: p.area, unit: 'M²' },
    { icon: 'bed', value: p.rooms, unit: 'Habitaciones' },
    { icon: 'toilet', value: p.baths, unit: 'Baños' },
  ];

  return (
    <>
      <h1 className="o-title">{`${p.type} en ${p.zone} en ${ops.map((op) => op.noun).join(' y ')}`}</h1>

      <div className="c-property-page__main">
        <Gallery photos={p.photos} alt={`${p.type} en ${p.location}`}>
          {clientView && enabled && (
            <button type="button" className="c-property-page__save" aria-label="Guardar inmueble" aria-pressed={saved} onClick={() => toggle(p.id, p.title ?? `${p.type} en ${p.zone}`)}>
              <img src={`/img/icons/bookmark-${saved ? 'lime' : 'solid'}.svg`} alt="" width="32" height="32" />
            </button>
          )}
        </Gallery>

        <div className="c-property-page__info">
          {ops.map((op, i) => (
            <div key={op.key} className="c-property-page__price-row">
              <p className={`c-property-page__price${i > 0 ? ' c-property-page__price--secondary' : ''}`}>
                {formatPrice(p.prices[op.key])}
                {op.key === 'alquiler' && <small className="c-property-page__per">/mes</small>}
              </p>
              <span className={`o-badge o-badge--plain o-badge--${op.mod}`}>{op.label}</span>
            </div>
          ))}
          <p className="c-property-page__type">{p.type}</p>
          <p className="c-property-page__location">
            <img src="/img/icons/map-pin.svg" alt="" width="18" height="18" /> {p.location}
          </p>

          <ul className="c-property-page__stats">
            {stats.filter((s) => s.value != null).map((s) => (
              <li key={s.icon} className="c-property-page__stat">
                <img src={`/img/icons/${s.icon}.svg`} alt="" width="20" height="20" />
                <span>{s.value} <span className="c-property-page__unit">{s.unit}</span></span>
              </li>
            ))}
          </ul>

          <div className="c-property-page__agent">
            <div className="c-property-page__contact">
              <img className="c-property-page__avatar" src={p.contact.photo} alt="" />
              <div className="c-property-page__contact-info">
                <p className="c-property-page__contact-name">{p.contact.name}</p>
                <p className="c-property-page__muted">{p.contact.phone}</p>
              </div>
              {clientView && (
                <Link className="o-btn o-btn--ghost o-btn--normal-case" to={`/asesores/${p.advisorId}`}>Ver Perfil</Link>
              )}
            </div>
            <a className="c-property-page__muted c-property-page__email" href={`mailto:${p.contact.email}`}>{p.contact.email}</a>
          </div>
        </div>
      </div>

      <section className="c-property-page__description">
        <h2 className="c-property-page__subtitle">Descripción</h2>
        <p className="c-property-page__text">{p.description}</p>
      </section>
      {clientView && <Related id={p.id} />}
    </>
  );
}

// listPath / listLabel: lista a la que se vuelve si no se llegó desde una tarjeta.
// trail: migas anteriores a "Detalles del inmueble" (por defecto, solo la lista).
// clientView: muestra lo que solo usa el cliente (guardar, perfil público del asesor).
export default function PropertyPage({ listPath = '/inmuebles', listLabel = 'Inmuebles', trail, backLabel, clientView = true }) {
  const { id } = useParams();
  const { state } = useLocation();
  // Vuelve a la lista de origen (con su búsqueda); si se entró directo, al catálogo.
  const back = state?.from ?? listPath;
  const property = useAsync(() => getProperty(id), [id]);

  return (
    <div className="o-container o-page c-property-page">
      <PageNav
        items={[...(trail ?? [{ label: listLabel, to: back }]), { label: 'Detalles del inmueble' }]}
        back={{ to: back, label: backLabel ?? `Volver a ${listLabel}` }}
      />

      <div className="c-property-page__body">
        <AsyncView state={property}>
          {(p) => (p ? <PropertyDetail property={p} clientView={clientView} /> : (
            <p className="o-muted">Este inmueble no existe o ya no está disponible.</p>
          ))}
        </AsyncView>
      </div>
    </div>
  );
}
