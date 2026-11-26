import ActionMenu from './ActionMenu';
import Icon from './Icon';
import { formatArea, formatMoney, propertyStatus } from '../lib';

// Tarjeta de inmueble del panel (la de atlantis-dashboard). Eliminar = desactivar; uno inactivo se reactiva.
export default function PropertyCard({ property: p, advisorName, onEdit, onDelete, onReactivate }) {
  const status = propertyStatus(p);
  return (
    <article className={`po-card pc-prop ${p.activo === false ? 'is-inactive' : ''}`}>
      <div className="pc-prop__media">
        <img className="pc-prop__img" src={p.foto} alt="" />
        <span className={`po-badge po-badge--${status.key} pc-prop__status`}>{status.label}</span>
        {p.tipo && <span className="pc-prop__type">{p.tipo}</span>}
        <ActionMenu
          className="pc-prop__menu"
          label={p.titulo}
          items={[
            { label: 'Editar', icon: 'edit', onSelect: onEdit },
            p.activo === false
              ? { label: 'Reactivar', icon: 'eye', onSelect: onReactivate }
              : { label: 'Eliminar', icon: 'trash', onSelect: onDelete, danger: true },
          ]}
        />
      </div>
      <div className="pc-prop__body">
        <ul className="pc-prop__prices">
          {p.inmueble_modalidad.map((m) => (
            <li key={m.tipo_operacion}>
              <strong>{formatMoney(m.precio)}</strong>
              <span>{m.tipo_operacion === 'alquiler' ? '/mes · Alquiler' : 'Venta'}</span>
            </li>
          ))}
        </ul>
        <h2 className="pc-prop__title">{p.titulo}</h2>
        <p className="pc-prop__place"><Icon name="pin" size={14} /> {p.ubicacion}</p>
        {advisorName && <p className="pc-prop__place"><Icon name="key" size={14} /> {advisorName}</p>}
        <ul className="pc-prop__specs">
          {p.metros_cuadrados != null && <li><Icon name="area" size={14} /> {formatArea(p.metros_cuadrados)}</li>}
          {p.habitaciones != null && <li><Icon name="bed" size={14} /> {p.habitaciones} hab.</li>}
          {p['baños'] != null && <li><Icon name="bath" size={14} /> {p['baños']} baño{p['baños'] === 1 ? '' : 's'}</li>}
        </ul>
      </div>
    </article>
  );
}
