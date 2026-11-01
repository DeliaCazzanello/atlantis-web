import { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import Divider from '../components/Divider';
import PageNav from '../components/PageNav';
import PillTabs from '../components/PillTabs';
import ProfileCard from '../components/ProfileCard';
import PropertyCard from '../components/PropertyCard';
import useAsync from '../hooks/useAsync';
import { getAdvisor } from '../services/advisors';
import './AdvisorPage.css';

// Perfil público del asesor, visto por el cliente.
export default function AdvisorPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [filter, setFilter] = useState('todos');
  const advisor = useAsync(() => getAdvisor(id), [id]);
  // Vuelve a donde se abrió (lista de asesores, detalle o lista de inmuebles); si se entró directo, a Asesores.
  const back = state?.from ?? '/asesores';

  return (
    <div className="o-container o-page">
      <AsyncView state={advisor}>
        {(a) => {
          if (!a) return <p className="o-muted">Este asesor no existe o ya no forma parte del equipo.</p>;
          const withOp = (op) => a.properties.filter((p) => p.prices[op] != null);
          const visible = filter === 'todos' ? a.properties : withOp(filter);
          return (
            <>
              <PageNav
                items={[{ label: 'Asesores', to: '/asesores' }, { label: `Perfil de ${a.name}` }]}
                back={{ to: back, label: 'Volver' }}
              />
              <ProfileCard person={a} />

              <section className="c-advisor-public__listings">
                <div className="o-heading">
                  <h2 className="o-title">Inmuebles Publicados ({a.properties.length})</h2>
                  <Divider />
                </div>
                <PillTabs
                  label="Filtrar inmuebles"
                  active={filter}
                  onSelect={setFilter}
                  items={[
                    { key: 'todos', label: `Todos (${a.properties.length})` },
                    { key: 'alquiler', label: `Alquiler (${withOp('alquiler').length})` },
                    { key: 'venta', label: `Venta (${withOp('venta').length})` },
                  ]}
                />
                <div className="o-grid o-grid--4 o-grid--loose">
                  {visible.map((p) => <PropertyCard key={p.id} property={p} showContact linkTo={`/inmuebles/${p.id}`} />)}
                </div>
              </section>
            </>
          );
        }}
      </AsyncView>
    </div>
  );
}
