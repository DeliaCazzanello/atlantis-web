import { Link } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import AdvisorTile from '../components/AdvisorTile';
import Divider from '../components/Divider';
import Hero from '../components/Hero';
import PropertyCard from '../components/PropertyCard';
import SearchForm from '../components/SearchForm';
import useAsync from '../hooks/useAsync';
import { getProperties } from '../services/properties';
import { getAdvisors } from '../services/advisors';
import './HomePage.css';

export default function HomePage({ user }) {
  const featured = useAsync(() => getProperties({ limit: 4 }), []);
  const advisors = useAsync(() => getAdvisors({ limit: 3 }), []);

  return (
    <>
      <Hero
        eyebrow="Propiedades en Puerto Ordaz"
        title={<>Tu próximo gran paso inmobiliario <span className="c-hero__accent">comienza aquí.</span></>}
        lead="Explora los inmuebles que tenemos para ofrecerte, acomodándose a tus preferencias y necesidades."
      >
        <SearchForm />
      </Hero>

      <section className="o-container o-section c-feature">
        <img className="c-feature__img" src="/img/feature.jpg" alt="Edificio residencial moderno" />
        <div className="c-feature__text">
          <p className="o-eyebrow">Nosotros te contactamos</p>
          <h2 className="o-title">Encuentra tu inmueble deseado</h2>
          <Divider />
          <p className="c-feature__lead">
            {user ? 'Personaliza' : 'Regístrate, personaliza'} tus preferencias y encuentra tu inmueble deseado con las recomendaciones que
            tenemos para ti. Guarda tus favoritos y nosotros te contactamos.
          </p>
          {!user && <Link className="o-btn o-btn--lime" to="/registro">Regístrate ahora</Link>}
        </div>
      </section>

      <section className="o-container o-section">
        <div className="o-section__head">
          <h2 className="o-title">Explora nuestros inmuebles</h2>
          <Link className="o-btn o-btn--ghost" to="/inmuebles">Ver todos los inmuebles</Link>
        </div>
        <AsyncView state={featured}>
          {(properties) => (
            <div className="o-grid o-grid--4 o-grid--loose">
              {properties.map((p) => <PropertyCard key={p.id} property={p} showContact linkTo={`/inmuebles/${p.id}`} />)}
            </div>
          )}
        </AsyncView>
      </section>

      <section className="o-container o-section c-advisors">
        <div className="c-advisors__text">
          <h2 className="o-title">Conoce a nuestros asesores</h2>
          <Divider />
          <p className="c-advisors__lead">
            Revisa los perfiles de nuestros asesores y navega por los inmuebles que tienen para ofrecerte.
          </p>
          <Link className="o-btn o-btn--lime" to="/asesores">Ver todos los asesores</Link>
        </div>
        <AsyncView state={advisors}>
          {(list) => (
            <div className="o-grid o-grid--loose c-advisors__list">
              {list.map((a) => <AdvisorTile key={a.id} advisor={a} />)}
            </div>
          )}
        </AsyncView>
      </section>
    </>
  );
}
