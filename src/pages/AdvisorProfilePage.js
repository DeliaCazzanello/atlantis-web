import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AsyncView from '../components/AsyncView';
import Divider from '../components/Divider';
import PageNav from '../components/PageNav';
import ProfileCard from '../components/ProfileCard';
import PillTabs from '../components/PillTabs';
import PropertyCard from '../components/PropertyCard';
import Icon from '../components/Icon';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import PropertyForm, { propertyToForm } from '../components/PropertyForm';
import useAsync from '../hooks/useAsync';
import { getAdvisorProfile } from '../services/properties';
import { createProperty, deactivateProperty, updateProperty } from '../services/propertyActions';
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
  const [version, setVersion] = useState(0); // recarga la lista
  const state = useAsync(() => getAdvisorProfile(user.id), [user.id, version]);
  const { state: navState } = useLocation();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // inmueble en edición
  const [deleting, setDeleting] = useState(null); // inmueble por desactivar
  const [deleteError, setDeleteError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(navState?.notice ?? '');
  const closeForm = useCallback(() => setFormOpen(false), []);
  const closeEdit = useCallback(() => setEditing(null), []);
  const closeDelete = useCallback(() => { setDeleting(null); setDeleteError(''); }, []);

  // Si falla, el error sale en el formulario o el diálogo.
  async function handleRegister(payload) {
    await createProperty(user.id, payload);
    setFormOpen(false);
    setNotice(`"${payload.titulo}" se registró correctamente.`);
    setVersion((v) => v + 1);
  }

  async function handleEdit(payload) {
    await updateProperty(user.id, editing, payload);
    setEditing(null);
    setNotice(`Se guardaron los cambios de "${payload.titulo}".`);
    setVersion((v) => v + 1);
  }

  // Se desactiva, no se borra (negociaciones y favoritos lo referencian).
  async function handleDelete() {
    setBusy(true);
    setDeleteError('');
    try {
      await deactivateProperty(deleting);
      setNotice(`"${titleOf(deleting)}" se desactivó y ya no aparece en el catálogo.`);
      setDeleting(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setDeleteError(err.userMessage ?? 'No se pudo desactivar el inmueble. Revisa tu conexión e intenta de nuevo.');
    }
    setBusy(false);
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
        <ConfirmDialog
          title="Desactivar inmueble"
          confirmLabel={busy ? 'Desactivando…' : 'Desactivar inmueble'}
          danger
          busy={busy}
          error={deleteError}
          onConfirm={handleDelete}
          onCancel={closeDelete}
        >
          ¿Seguro que quieres desactivar <strong>{titleOf(deleting)}</strong>? Dejará de aparecer en el catálogo y en las
          recomendaciones de tus prospectos. Sus negociaciones y comisiones se conservan, y puedes reactivarlo desde el panel del asesor.
        </ConfirmDialog>
      )}
    </div>
  );
}
