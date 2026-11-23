import { useState } from 'react';
import Icon from '../components/Icon';
import SelectField from '../components/SelectField';
import ProspectRow from '../components/ProspectRow';
import AsyncView from '../components/AsyncView';
import useAsync from '../hooks/useAsync';
import { getProspects } from '../services/prospects';
import { filterProspects } from '../lib';
import './ProspectsPage.css';

export default function ProspectsPage({ user }) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('todos');
  const [order, setOrder] = useState('desc');
  const state = useAsync(() => getProspects(user.id), [user.id]);

  return (
    <div className="o-container o-page">
      <h1 className="o-title">Prospectos Priorizados</h1>

      <div className="c-filters">
        <div className="o-field o-field--filter c-filters__search">
          <label className="o-field__label" htmlFor="prospect-search">Buscar Prospecto</label>
          <div className="o-field__control">
            <input
              id="prospect-search"
              type="search"
              className="o-field__input"
              placeholder="Buscar prospecto por nombre"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="o-field__icon"><Icon name="search" size={18} /></span>
          </div>
        </div>
        <SelectField
          id="prospect-level"
          className="o-field--filter"
          label="Nivel de Interés"
          value={level}
          onChange={setLevel}
          options={[['todos', 'Todos'], ['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja']]}
        />
        <SelectField
          id="prospect-order"
          className="o-field--filter"
          label="Orden"
          value={order}
          onChange={setOrder}
          options={[['desc', 'Mayor a Menor'], ['asc', 'Menor a Mayor']]}
        />
      </div>

      <AsyncView state={state}>
        {(all) => {
          const prospects = filterProspects(all, { query, level, order });
          return (
            <div className="o-stack">
              {prospects.map((p) => <ProspectRow key={p.id} prospect={p} />)}
              {prospects.length === 0 && <p className="o-muted">No hay prospectos que coincidan con la búsqueda.</p>}
            </div>
          );
        }}
      </AsyncView>
    </div>
  );
}
