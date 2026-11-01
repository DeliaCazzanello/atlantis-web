import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Layout';
import AsyncView from '../components/AsyncView';
import AdvisorCard from '../components/AdvisorCard';
import PillTabs from '../components/PillTabs';
import PropertyCard from '../components/PropertyCard';
import Icon from '../components/Icon';
import useAsync from '../hooks/useAsync';
import { getAdvisorProfile } from '../services/properties';
import './AdvisorProfilePage.css';

export default function AdvisorProfilePage() {
  const [filter, setFilter] = useState('todos');
  const state = useAsync(getAdvisorProfile, []);

  return (
    <AsyncView state={state}>
      {(advisor) => {
        const { properties } = advisor;
        const count = (op) => properties.filter((p) => p.operation === op).length;
        const visible = filter === 'todos' ? properties : properties.filter((p) => p.operation === filter);
        return (
          <>
            <Breadcrumb items={[{ label: 'Asesores', to: '/mis-inmuebles' }, { label: `Perfil de ${advisor.name}` }]} />
            <Link className="o-icon-text c-advisor-page__back" to="/prospectos">
              <Icon name="back" size={14} /> Volver a Asesores
            </Link>

            <AdvisorCard advisor={advisor} />

            <div className="c-advisor-page__head">
              <h2 className="o-title">Mis Inmuebles ({properties.length})</h2>
              <button type="button" className="o-btn o-btn--lime">
                <Icon name="plus" size={14} strokeWidth={3} /> Registrar inmueble
              </button>
            </div>

            <PillTabs
              label="Filtrar inmuebles"
              active={filter}
              onSelect={setFilter}
              items={[
                { key: 'todos', label: `Todos (${properties.length})` },
                { key: 'alquiler', label: `Alquiler (${count('alquiler')})` },
                { key: 'venta', label: `Venta (${count('venta')})` },
              ]}
            />

            <div className="o-grid o-grid--4 c-advisor-page__grid">
              {visible.map((p) => <PropertyCard key={p.id} property={p} />)}
            </div>
          </>
        );
      }}
    </AsyncView>
  );
}
