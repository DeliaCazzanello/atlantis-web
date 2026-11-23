import { useParams } from 'react-router-dom';
import useAsync from '../hooks/useAsync';
import { getProspectProfile } from '../services/prospects';
import PropertyPage from './PropertyPage';

// Detalle de un inmueble guardado por un prospecto, visto por el asesor desde el perfil del prospecto.
export default function ProspectPropertyPage({ user }) {
  const { prospectId } = useParams();
  const prospect = useAsync(() => getProspectProfile(user.id, prospectId), [user.id, prospectId]);
  const profilePath = `/prospectos/${prospectId}/guardados`;
  const name = prospect.data?.name;
  return (
    <PropertyPage
      listPath={profilePath}
      trail={[
        { label: 'Prospectos', to: '/prospectos' },
        // Mientras carga el nombre se muestra un texto genérico; la miga es navegable igual.
        { label: name ? `Perfil de ${name}` : 'Perfil del prospecto', to: profilePath },
      ]}
      backLabel="Volver al perfil"
      clientView={false}
    />
  );
}
