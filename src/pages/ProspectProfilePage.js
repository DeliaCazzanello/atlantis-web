import { Link, Navigate, useParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import PillTabs from '../components/PillTabs';
import ProspectCard from '../components/ProspectCard';
import MatchCard from '../components/MatchCard';
import PageNav from '../components/PageNav';
import PropertyCard from '../components/PropertyCard';
import SearchRow from '../components/SearchRow';
import useAsync from '../hooks/useAsync';
import { getProspectProfile } from '../services/prospects';
import './ProspectProfilePage.css';

const TABS = ['recomendaciones', 'guardados', 'historial'];

export default function ProspectProfilePage({ user }) {
  const { id, tab } = useParams();
  const state = useAsync(() => getProspectProfile(user.id, id), [user.id, id]);

  if (!TABS.includes(tab)) return <Navigate to={`/prospectos/${id}/recomendaciones`} replace />;

  return (
    <div className="o-container o-page">
      <AsyncView state={state}>
        {(prospect) => (prospect ? <Profile prospect={prospect} tab={tab} /> : (
          <p className="o-muted">Prospecto no encontrado. <Link to="/prospectos">Volver a Prospectos</Link></p>
        ))}
      </AsyncView>
    </div>
  );
}

function Profile({ prospect, tab }) {
  const base = `/prospectos/${prospect.id}`;
  const tabs = [
    { key: 'recomendaciones', label: `Recomendaciones (${prospect.recommendations.length})`, to: `${base}/recomendaciones` },
    { key: 'guardados', label: `Inmuebles Guardados (${prospect.savedProperties.length})`, to: `${base}/guardados` },
    { key: 'historial', label: `Historial de Búsquedas (${prospect.history.length})`, to: `${base}/historial` },
  ];

  return (
    <>
      <PageNav items={[{ label: 'Prospectos', to: '/prospectos' }, { label: `Perfil de ${prospect.name}` }]} />
      <h1 className="o-title">Recomendaciones del prospecto</h1>

      <div className="c-profile">
        <ProspectCard prospect={prospect} />

        <section className="c-profile__main">
          <div className="c-profile__tabs">
            <PillTabs items={tabs} active={tab} label="Secciones del prospecto" />
          </div>

          {tab === 'recomendaciones' && (
            <div className="o-stack">
              <p className="c-profile__hint">Propiedades afines sugeridas por el sistema para ofrecer al prospecto.</p>
              {prospect.recommendations.map((m) => <MatchCard key={m.id} match={m} />)}
            </div>
          )}

          {tab === 'guardados' && (
            <div className="o-grid o-grid--3">
              {prospect.savedProperties.map((p) => <PropertyCard
                  key={p.id}
                  property={p}
                  showContact
                  clientView={false}
                  linkTo={`/prospectos/${prospect.id}/inmuebles/${p.id}`}
                />)}
            </div>
          )}

          {tab === 'historial' && (
            <div className="o-stack">
              {prospect.history.map((s) => <SearchRow key={s.id} search={s} />)}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
