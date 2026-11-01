import PropertyCard from '../components/PropertyCard';
import AsyncView from '../components/AsyncView';
import useAsync from '../hooks/useAsync';
import { getProperties } from '../services/properties';

// shortcut: el módulo de cliente no tiene diseño aún; muestra el catálogo con los mismos componentes.
export default function ClientHomePage({ user }) {
  const state = useAsync(getProperties, []);
  return (
    <>
      <h1 className="o-title">Hola, {user.name}</h1>
      <AsyncView state={state}>
        {(properties) => (
          <>
            <p className="o-muted">Inmuebles disponibles ({properties.length})</p>
            <div className="o-grid o-grid--4">
              {properties.map((p) => <PropertyCard key={p.id} property={p} showContact />)}
            </div>
          </>
        )}
      </AsyncView>
    </>
  );
}
