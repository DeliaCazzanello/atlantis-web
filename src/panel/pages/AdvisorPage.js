import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import Icon from '../components/Icon';
import PropertyCard from '../components/PropertyCard';
import useAsync from '../hooks/useAsync';
import usePropertyActions from '../hooks/usePropertyActions';
import { initials, isCaptador, captadorName } from '../lib';
import { getAllProperties, getUsers, ROLE_LABELS } from '../services';
import './ProfilePage.css';
import './PropertiesPage.css';

// Perfil de un asesor visto por el gestor o el CEO: sus datos de contacto y sus inmuebles (con la opción de eliminarlos).
export default function AdvisorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);
  const state = useAsync(() => Promise.all([getUsers(), getAllProperties(id)]), [id, version]);
  const advisors = (state.data?.[0] ?? []).filter((u) => isCaptador(u) && u.activo).map((u) => [u.id, captadorName(u)]);
  const actions = usePropertyActions(() => setVersion((v) => v + 1), advisors);

  return (
    <AsyncView state={state}>
      {([users, properties]) => {
        const advisor = users.find((u) => u.id === id && u.rol === 2);
        if (!advisor) return <Navigate to="/gestor/perfiles" replace />;
        return (
          <>
            <div className="po-page-head">
              <div>
                <button type="button" className="pc-back" onClick={() => navigate('/gestor/perfiles')}>
                  <Icon name="arrowLeft" size={16} /> Volver
                </button>
                <p className="po-eyebrow">Perfil</p>
                <h1 className="po-title">{advisor.nombre}<span className="po-count">{properties.length}</span></h1>
              </div>
            </div>
            {actions.notice && <p className="po-notice" role="status">{actions.notice}</p>}

            <div className="pc-profile">
              <aside className="po-card po-kpi--hero pc-profile__summary">
                {advisor.foto
                  ? <img className="pc-profile__avatar pc-profile__avatar--photo" src={advisor.foto} alt="" />
                  : <span className="pc-profile__avatar" aria-hidden="true">{initials(advisor.nombre)}</span>}
                <h2 className="pc-profile__name">{advisor.nombre}</h2>
                <p className="pc-profile__role">{ROLE_LABELS[advisor.rol]}</p>
                <ul className="pc-profile__contact">
                  <li><Icon name="mail" size={15} /> {advisor.correo}</li>
                  {advisor.telefono && <li><Icon name="phone" size={15} /> {advisor.telefono}</li>}
                  {advisor.whatsapp && (
                    <li>
                      <Icon name="whatsapp" size={15} />
                      <a href={advisor.whatsapp} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
                    </li>
                  )}
                </ul>
              </aside>

              <div className="pc-profile__forms">
                {properties.length ? (
                  <div className="pc-prop-grid">
                    {properties.map((p) => (
                      <PropertyCard key={p.id} property={p} onEdit={() => actions.edit(p)} onDelete={() => actions.remove(p)} onReactivate={() => actions.reactivate(p)} />
                    ))}
                  </div>
                ) : <p className="po-card po-empty">Este asesor aún no tiene inmuebles captados.</p>}
              </div>
            </div>
            {actions.modals}
          </>
        );
      }}
    </AsyncView>
  );
}
