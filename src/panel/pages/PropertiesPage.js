import { useState } from 'react';
import AsyncView from '../components/AsyncView';
import Icon from '../components/Icon';
import PropertyCard from '../components/PropertyCard';
import SelectField from '../components/SelectField';
import useAsync from '../hooks/useAsync';
import usePropertyActions from '../hooks/usePropertyActions';
import { propertyStatus, isCaptador, captadorName, captadorOf } from '../lib';
import { getAllProperties, getUsers } from '../services';
import './PropertiesPage.css';

const STATUS_OPTIONS = [
  ['disponible', 'Disponible'],
  ['apartado', 'Apartado'],
  ['vendido', 'Vendido'],
  ['alquilado', 'Alquilado'],
  ['inactivo', 'Inactivo'],
];

// Inventario global (como el del administrador en atlantis-dashboard): el gestor y el CEO ven todo y pueden eliminar.
export default function PropertiesPage() {
  const [version, setVersion] = useState(0); // sube tras cada cambio para volver a cargar la lista
  const state = useAsync(() => Promise.all([getAllProperties(), getUsers()]), [version]);
  const advisors = (state.data?.[1] ?? []).filter((u) => isCaptador(u) && u.activo).map((u) => [u.id, captadorName(u)]);
  const actions = usePropertyActions(() => setVersion((v) => v + 1), advisors);
  const [filters, setFilters] = useState({ tipo: '', estado: '', operacion: '', asesor: '', q: '' });
  const set = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }));

  return (
    <>
      <AsyncView state={state}>
        {([properties, users]) => {
          const q = filters.q.trim().toLowerCase();
          const visible = properties.filter((p) =>
            (!filters.tipo || p.tipo === filters.tipo) &&
            (!filters.estado || propertyStatus(p).key === filters.estado) &&
            (!filters.operacion || p.inmueble_modalidad.some((m) => m.tipo_operacion === filters.operacion)) &&
            (!filters.asesor || p.id_asesor === filters.asesor) &&
            (!q || p.titulo.toLowerCase().includes(q)));
          const types = [...new Set(properties.map((p) => p.tipo).filter(Boolean))].map((t) => [t, t]);

          return (
            <>
              <div className="po-page-head">
                <div>
                  <p className="po-eyebrow">Inventario</p>
                  <h1 className="po-title">Inventario global<span className="po-count">{properties.length}</span></h1>
                </div>
              </div>
              {actions.notice && <p className="po-notice" role="status">{actions.notice}</p>}

              <div className="po-filters po-filters--wide">
                <SelectField id="f-tipo" label="Tipo" value={filters.tipo} onChange={set('tipo')} options={types} placeholder="Todos" />
                <SelectField id="f-estado" label="Estado comercial" value={filters.estado} onChange={set('estado')} options={STATUS_OPTIONS} placeholder="Todos" />
                <SelectField id="f-op" label="Operación" value={filters.operacion} onChange={set('operacion')} options={[['venta', 'Venta'], ['alquiler', 'Alquiler']]} placeholder="Todos" />
                <SelectField id="f-asesor" label="Asesor" value={filters.asesor} onChange={set('asesor')} options={users.filter(isCaptador).map((u) => [u.id, captadorName(u)])} placeholder="Todos" />
                <div className="po-field">
                  <label className="po-field__label" htmlFor="f-q">Buscar</label>
                  <div className="po-field__control">
                    <input id="f-q" type="search" className="po-field__input" placeholder="Buscar inmueble por título" value={filters.q} onChange={(e) => set('q')(e.target.value)} />
                    <span className="po-field__icon"><Icon name="search" size={16} /></span>
                  </div>
                </div>
              </div>

              {visible.length ? (
                <div className="pc-prop-grid">
                  {visible.map((p) => (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      advisorName={captadorOf(users, p.id_asesor)}
                      onEdit={() => actions.edit(p)}
                      onDelete={() => actions.remove(p)}
                      onReactivate={() => actions.reactivate(p)}
                    />
                  ))}
                </div>
              ) : <p className="po-card po-empty">{properties.length ? 'Ningún inmueble coincide con los filtros.' : 'Aún no hay inmuebles registrados.'}</p>}
            </>
          );
        }}
      </AsyncView>

      {actions.modals}
    </>
  );
}
