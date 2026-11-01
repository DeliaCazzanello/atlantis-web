import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import Divider from '../components/Divider';
import PageNav from '../components/PageNav';
import ProfileCard from '../components/ProfileCard';
import PillTabs from '../components/PillTabs';
import PropertyCard from '../components/PropertyCard';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import PropertyForm, { propertyToForm } from '../components/PropertyForm';
import useAsync from '../hooks/useAsync';
import { getAdvisorProfile } from '../services/properties';
import { getMyProfile } from '../services/users';
import './AdvisorProfilePage.css';

// Mismo título que muestra el formulario de edición.
const titleOf = (p) => propertyToForm(p).values.titulo;

// public.usuario no guarda cargo; todos los asesores lo comparten.
const ADVISOR_TITLE = 'Asesor Inmobiliario en Atlantis Bienes Raíces';

export default function AdvisorProfilePage({ user }) {
  const [filter, setFilter] = useState('todos');
  // Datos del perfil: reales, desde public.usuario.
  const me = useAsync(() => getMyProfile(user.id), [user.id]);
  // shortcut: los inmuebles aún salen de los datos de prueba; pasar a inmueble/inmueble_modalidad filtrando por id_asesor.
  const state = useAsync(getAdvisorProfile, []);
  const { state: navState } = useLocation();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // inmueble en edición
  const [deleting, setDeleting] = useState(null); // inmueble por eliminar
  const [notice, setNotice] = useState(navState?.notice ?? '');
  const closeForm = useCallback(() => setFormOpen(false), []);
  const closeEdit = useCallback(() => setEditing(null), []);
  const closeDelete = useCallback(() => setDeleting(null), []);

  // shortcut: solo interfaz. Al conectar Supabase:
  // registrar → insert en inmueble (id_asesor = user.id) + inmueble_modalidad, y fotos comprimidas a Storage;
  // editar → update del inmueble y reemplazo de sus modalidades; eliminar → delete (modalidades y fotos incluidas).
  function handleRegister(payload) {
    setFormOpen(false);
    setNotice(`Vista previa: "${payload.titulo}" aún no se guarda; el registro se conectará a la base de datos.`);
  }

  function handleEdit(payload) {
    setEditing(null);
    setNotice(`Vista previa: los cambios de "${payload.titulo}" aún no se guardan; la edición se conectará a la base de datos.`);
  }

  function handleDelete() {
    setNotice(`Vista previa: "${titleOf(deleting)}" aún no se elimina; la eliminación se conectará a la base de datos.`);
    setDeleting(null);
  }

  return (
    <div className="o-container o-page">
      <AsyncView state={state}>
        {(advisor) => {
          const { properties } = advisor;
          const withOp = (op) => properties.filter((p) => p.prices[op] != null);
          const count = (op) => withOp(op).length;
          const visible = filter === 'todos' ? properties : withOp(filter);
          return (
            <>
              <PageNav items={[{ label: 'Mi perfil' }]} />
              {notice && <p className="o-notice" role="status">{notice}</p>}

              <AsyncView state={me}>{(person) => <ProfileCard person={{ ...person, title: ADVISOR_TITLE }} editTo="/mis-inmuebles/editar" />}</AsyncView>

              <div className="c-advisor-page__head">
                <div className="o-heading">
                  <h2 className="o-title">Mis Inmuebles ({properties.length})</h2>
                  <Divider />
                </div>
                <button type="button" className="o-btn o-btn--lime" onClick={() => setFormOpen(true)}>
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

              <div className="o-grid o-grid--4 o-grid--loose c-advisor-page__grid">
                {visible.map((p) => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    linkTo={`/mis-inmuebles/${p.id}`}
                    onEdit={() => setEditing(p)}
                    onDelete={() => setDeleting(p)}
                  />
                ))}
              </div>
            </>
          );
        }}
      </AsyncView>
      {formOpen && (
        <Modal title="Registrar inmueble" onClose={closeForm}>
          <PropertyForm onSubmit={handleRegister} onCancel={closeForm} />
        </Modal>
      )}
      {editing && (
        <Modal title="Editar inmueble" onClose={closeEdit}>
          <PropertyForm initial={propertyToForm(editing)} submitLabel="Guardar cambios" onSubmit={handleEdit} onCancel={closeEdit} />
        </Modal>
      )}
      {deleting && (
        <Modal title="Eliminar inmueble" onClose={closeDelete}>
          <div className="c-advisor-page__confirm">
            <p>
              ¿Seguro que quieres eliminar <strong>{titleOf(deleting)}</strong>? Se quitará del catálogo y de las
              recomendaciones de tus prospectos. Esta acción no se puede deshacer.
            </p>
            <div className="o-form-card__actions">
              <button type="button" className="o-btn o-btn--ghost" onClick={closeDelete}>Cancelar</button>
              <button type="button" className="o-btn o-btn--danger" onClick={handleDelete}>Eliminar inmueble</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
