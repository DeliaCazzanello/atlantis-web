import { Link } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import Icon from '../components/Icon';
import useAsync from '../hooks/useAsync';
import { initials, propertyStatus } from '../lib';
import { getAllProperties, getUsers, ROLE_LABELS } from '../services';

// Dashboard del gestor y del CEO: cifras del equipo y del inventario, con los últimos perfiles e inmuebles.
export default function DashboardPage() {
  const state = useAsync(() => Promise.all([getUsers(), getAllProperties()]), []);

  return (
    <>
      <div className="po-page-head">
        <div>
          <p className="po-eyebrow">Dashboard</p>
          <h1 className="po-title">Equipo e inventario</h1>
        </div>
      </div>

      <AsyncView state={state}>
        {([users, properties]) => {
          const active = users.filter((u) => u.activo);
          const team = active.filter((u) => u.rol !== 1); // usuario también guarda clientes y propietarios (con o sin cuenta): no son del equipo
          const published = properties.filter((p) => p.activo !== false);
          return (
            <div className="po-stack">
              <section className="po-grid po-grid--kpi" aria-label="Resumen">
                <article className="po-card po-kpi">
                  <span className="po-kpi__icon"><Icon name="users" size={22} /></span>
                  <div>
                    <p className="po-kpi__label">Equipo activo</p>
                    <p className="po-kpi__value">{team.length}</p>
                    <p className="po-kpi__hint">
                      <strong>{team.filter((u) => u.rol === 2).length}</strong> asesores · <strong>{team.filter((u) => u.rol === 3).length}</strong> administradores · <strong>{team.filter((u) => u.rol === 4).length}</strong> CEO
                    </p>
                  </div>
                </article>
                <article className="po-card po-kpi">
                  <span className="po-kpi__icon"><Icon name="key" size={22} /></span>
                  <div>
                    <p className="po-kpi__label">Asesores activos</p>
                    <p className="po-kpi__value">{active.filter((u) => u.rol === 2).length}</p>
                    <p className="po-kpi__hint">Captan y cierran negocios</p>
                  </div>
                </article>
                <article className="po-card po-kpi">
                  <span className="po-kpi__icon"><Icon name="home" size={22} /></span>
                  <div>
                    <p className="po-kpi__label">Inmuebles publicados</p>
                    <p className="po-kpi__value">{published.length}</p>
                    <p className="po-kpi__hint"><strong>{properties.length}</strong> en el inventario global</p>
                  </div>
                </article>
              </section>

              <div className="po-grid po-grid--split">
                <section className="po-card po-card--flush">
                  <div className="po-card__head">
                    <h2 className="po-card__title">Usuarios</h2>
                    <Link className="pc-more" to="/gestor/perfiles">Ver todos</Link>
                  </div>
                  <div className="po-table-wrap">
                    <table className="po-table">
                      <thead>
                        <tr><th>Usuario</th><th>Rol</th></tr>
                      </thead>
                      <tbody>
                        {users.slice(0, 5).map((u) => (
                          <tr key={u.id} className={u.activo ? '' : 'is-inactive'}>
                            <td>
                              <div className="po-thumb">
                                <span className="po-avatar" aria-hidden="true">{initials(u.nombre)}</span>
                                <div>
                                  <p className="po-thumb__title">{u.nombre}</p>
                                  <p className="po-thumb__meta">{u.correo}</p>
                                </div>
                              </div>
                            </td>
                            <td><span className={`po-badge po-badge--${u.activo ? 'disponible' : 'inactivo'}`}>{ROLE_LABELS[u.rol] ?? u.rol}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="po-card po-card--flush">
                  <div className="po-card__head">
                    <h2 className="po-card__title">Inmuebles recientes</h2>
                    <Link className="pc-more" to="/gestor/inmuebles">Ver todos</Link>
                  </div>
                  {properties.length ? (
                    <ul className="pc-mini-list">
                      {properties.slice(0, 4).map((p) => {
                        const status = propertyStatus(p);
                        return (
                          <li key={p.id} className="pc-mini-list__item">
                            <div className="po-thumb">
                              <img className="po-thumb__img" src={p.foto} alt="" />
                              <div>
                                <p className="po-thumb__title">{p.titulo}</p>
                                <p className="po-thumb__meta">{p.ubicacion}</p>
                              </div>
                            </div>
                            <span className={`po-badge po-badge--${status.key}`}>{status.label}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : <p className="po-empty">Aún no hay inmuebles registrados.</p>}
                </section>
              </div>
            </div>
          );
        }}
      </AsyncView>
    </>
  );
}
