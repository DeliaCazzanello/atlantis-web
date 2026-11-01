import AdvisorTile from '../components/AdvisorTile';
import AsyncView from '../components/AsyncView';
import Divider from '../components/Divider';
import Hero from '../components/Hero';
import useAsync from '../hooks/useAsync';
import { getAdvisors } from '../services/advisors';
import './AdvisorsPage.css';

export default function AdvisorsPage() {
  const state = useAsync(getAdvisors, []);
  return (
    <>
      <Hero
        image="/img/team.jpg"
        title={<>Nuestros asesores <span className="c-hero__accent">inmobiliarios</span></>}
        lead="Conoce al equipo de profesionales expertos listos para ayudarte a encontrar el inmueble de tus sueños. Visita sus perfiles y navega entre los inmuebles que tienen para ofrecerte."
      />

      <section className="o-container o-section">
        <div className="o-heading c-team__head">
          <h2 className="o-title">Equipo de Profesionales</h2>
          <Divider />
          <p className="o-heading__lead">Asesores capacitados y con experiencia en el mercado inmobiliario.</p>
        </div>
        <AsyncView state={state}>
          {(list) => (
            <div className="o-grid o-grid--loose c-team__grid">
              {list.map((a) => <AdvisorTile key={a.id} advisor={a} />)}
            </div>
          )}
        </AsyncView>
      </section>
    </>
  );
}
