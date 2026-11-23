import { Link, useLocation } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import ChipList from '../components/ChipList';
import Divider from '../components/Divider';
import PageNav from '../components/PageNav';
import ProfileCard from '../components/ProfileCard';
import PropertyCard from '../components/PropertyCard';
import useAsync from '../hooks/useAsync';
import { useFavorites } from '../hooks/useFavorites';
import { preferenceLabels } from '../lib';
import { getPreferences } from '../services/preferences';
import { getSavedProperties } from '../services/favorites';
import { getMyProfile } from '../services/users';
import './ClientProfilePage.css';

export default function ClientProfilePage({ user }) {
  // Datos de contacto: reales, desde public.usuario.
  const me = useAsync(() => getMyProfile(user.id), [user.id]);
  const prefs = useAsync(() => getPreferences(user.id), [user.id]);
  const saved = useAsync(getSavedProperties, []);
  const { has } = useFavorites(); // quitar aquí lo saca de la lista
  const { state } = useLocation();

  return (
    <div className="o-container o-page">
      <PageNav items={[{ label: 'Mi perfil' }]} />
      {state?.notice && <p className="o-notice" role="status">{state.notice}</p>}
      <AsyncView state={me}>{(person) => <ProfileCard person={person} editTo="/perfil/editar" />}</AsyncView>

      <section className="c-client-profile__section">
        <div className="o-heading">
          <h2 className="o-title">Mis preferencias</h2>
          <Divider />
        </div>
        <div className="c-client-profile__prefs">
          <AsyncView state={prefs}>
            {(p) => (p && preferenceLabels(p, { full: true }).length ? (
              <ChipList label="Mis preferencias" items={preferenceLabels(p, { full: true })} />
            ) : (
              <p className="o-muted">Aún no has configurado tus preferencias de búsqueda.</p>
            ))}
          </AsyncView>
          <Link className="o-btn o-btn--lime" to="/perfil/preferencias">Editar preferencias</Link>
        </div>
      </section>

      <AsyncView state={saved}>
        {(all) => {
          const list = all.filter((p) => has(p.id));
          return (
            <section className="c-client-profile__section">
              <div className="o-heading">
                <h2 className="o-title">Mis Inmuebles Guardados ({list.length})</h2>
                <Divider />
              </div>
              {list.length ? (
                <div className="o-grid o-grid--4 o-grid--loose">
                  {list.map((p) => <PropertyCard key={p.id} property={p} showContact linkTo={`/inmuebles/${p.id}`} />)}
                </div>
              ) : (
                <p className="o-muted">Aún no has guardado inmuebles. Toca el marcador de una tarjeta para guardarla.</p>
              )}
            </section>
          );
        }}
      </AsyncView>
    </div>
  );
}
