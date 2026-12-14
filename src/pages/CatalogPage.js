import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import ChipList from '../components/ChipList';
import Divider from '../components/Divider';
import Hero from '../components/Hero';
import PropertyCard from '../components/PropertyCard';
import SearchForm from '../components/SearchForm';
import useAsync from '../hooks/useAsync';
import { budgetLabels, preferenceLabels, recommendProperties } from '../lib';
import { getFavoriteIds } from '../services/favorites';
import { getPreferences } from '../services/preferences';
import { getProperties, getSimilarProperties, searchProperties } from '../services/properties';
import { saveSearch } from '../services/searches';
import './CatalogPage.css';

const searchChips = (f) =>
  [f.tipo, f.zona, f.hab && `${f.hab}+ Hab.`, f.banos && `${f.banos}+ Baños`, ...budgetLabels(f.min, f.max)].filter(Boolean);

function PropertyGrid({ list }) {
  return (
    <div className="o-grid o-grid--4 o-grid--loose">
      {list.map((p) => <PropertyCard key={p.id} property={p} showContact linkTo={`/inmuebles/${p.id}`} />)}
    </div>
  );
}

// Recomendación por comportamiento: lo que guardaron otros clientes que guardaron lo mismo que este cliente.
// Es un extra: sin guardados, sin coincidencias o si falla, no se muestra.
function SavedByOthers() {
  const similar = useAsync(() => getFavoriteIds().then((ids) => getSimilarProperties(ids)), []);
  if (!similar.data?.length) return null;
  return (
    <section className="o-container o-section">
      <div className="o-heading">
        <h2 className="o-title">Clientes como tú también guardaron</h2>
        <Divider />
        <p className="o-heading__lead">Basado en los inmuebles que guardaste y en lo que guardaron otros clientes</p>
      </div>
      <PropertyGrid list={similar.data} />
    </section>
  );
}

// Sin parámetros: catálogo con recomendados. Con ?tipo=…&zona=…: además, los resultados de esa búsqueda.
// user es opcional: el visitante sin cuenta busca y ve el catálogo, pero sin recomendados ni historial.
export default function CatalogPage({ user }) {
  const [params] = useSearchParams();
  const query = params.toString();
  const { state } = useLocation();
  const filters = Object.fromEntries(params);
  const results = useAsync(() => (query ? searchProperties(filters) : Promise.resolve([])), [query]);
  const all = useAsync(getProperties, []);
  const prefs = useAsync(() => (user ? getPreferences(user.id) : Promise.resolve(null)), [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const resultsRef = useRef(null);

  // Tras cada búsqueda la guarda en el historial y lleva la vista a los resultados (jsdom no implementa scrollIntoView).
  useEffect(() => {
    if (!query) return;
    resultsRef.current?.scrollIntoView?.({ behavior: 'smooth' });
    // El historial es un extra (solo con cuenta): si falla el guardado, el cliente igual ve sus resultados.
    if (user) saveSearch(Object.fromEntries(new URLSearchParams(query))).catch(() => {});
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Hero title="Busca nuevos inmuebles">
        <SearchForm />
      </Hero>

      {query && (
        <section ref={resultsRef} className="o-container o-section c-catalog__results">
          <div className="o-heading">
            <h2 className="o-title">Resultados de búsqueda</h2>
            <Divider />
          </div>
          <div className="c-catalog__filters">
            <ChipList label="Filtros aplicados" items={searchChips(filters)} />
          </div>
          <AsyncView state={results}>
            {(list) => (list.length ? <PropertyGrid list={list} /> : (
              <p className="o-muted c-catalog__empty">
                No encontramos inmuebles con esos filtros. Prueba ampliando el presupuesto o cambiando la zona.
              </p>
            ))}
          </AsyncView>
        </section>
      )}

      {user && (
        <section className="o-container o-section">
          <div className="o-heading">
            <h2 className="o-title">Recomendados para ti</h2>
            <Divider />
            <p className="o-heading__lead">Basado en tus preferencias de búsqueda</p>
          </div>

          {state?.notice && <p className="o-notice" role="status">{state.notice}</p>}

          <div className="c-catalog__filters">
            <AsyncView state={prefs}>
              {(p) => (p && preferenceLabels(p).length ? (
                <ChipList label="Tus preferencias" items={preferenceLabels(p)} />
              ) : (
                <p className="o-muted">Configura tus preferencias para recibir mejores recomendaciones.</p>
              ))}
            </AsyncView>
            <Link className="o-btn o-btn--ghost" to="/perfil/preferencias" state={{ from: query ? `/inmuebles?${query}` : '/inmuebles' }}>Editar preferencias</Link>
          </div>

          <AsyncView state={prefs}>
            {(p) => (
              <AsyncView state={all}>
                {(list) => {
                  const picks = recommendProperties(list, p);
                  return picks.length ? <PropertyGrid list={picks} /> : (
                    <p className="o-muted">
                      {p ? 'Aún no hay inmuebles que coincidan con al menos dos de tus preferencias.' : 'Sin preferencias no podemos recomendarte inmuebles todavía.'}
                    </p>
                  );
                }}
              </AsyncView>
            )}
          </AsyncView>
        </section>
      )}

      {user && <SavedByOthers />}

      <section className="o-container o-section">
        <div className="o-heading">
          <h2 className="o-title">Todos los inmuebles</h2>
          <Divider />
        </div>
        <AsyncView state={all}>{(list) => <PropertyGrid list={list} />}</AsyncView>
      </section>
    </>
  );
}
