import { useCallback, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import PropertyForm, { propertyToForm } from '../components/PropertyForm';
import useConfirm from './useConfirm';
import { registerClient, setPropertyActive, updateProperty } from '../services';

// Foto, título y ubicación del inmueble en los diálogos de confirmación.
const thumb = (p) => (
  <div className="po-thumb">
    <img className="po-thumb__img" src={p.foto} alt="" />
    <div>
      <p className="po-thumb__title">{p.titulo}</p>
      <p className="po-thumb__meta">{p.ubicacion}</p>
    </div>
  </div>
);

// Editar, eliminar (desactivar) y reactivar inmuebles, con sus confirmaciones. onSaved: recarga la lista.
// advisors: [[id, nombre]] para elegir el asesor captador en el formulario.
// Devuelve las acciones, el aviso de la última y `modals`, que la página dibuja.
export default function usePropertyActions(onSaved, advisors) {
  const [editing, setEditing] = useState(null); // inmueble en edición
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  const [ask, confirmDialog] = useConfirm();
  const closeEdit = useCallback(() => setEditing(null), []);
  const closeDelete = useCallback(() => setDeleting(null), []);

  function done(message) {
    setEditing(null);
    setDeleting(null);
    setNotice(message);
    onSaved();
  }

  // El propietario se registra (o se toma el existente por su correo).
  async function withOwner(payload) {
    const { cliente } = await registerClient(payload.propietario);
    return { ...payload, propietario: cliente };
  }

  const handleEdit = (payload) => ask({
    title: 'Guardar cambios',
    summary: thumb(editing),
    message: `Se actualizarán los datos de "${payload.titulo}" en el catálogo de Atlantis.`,
    confirmLabel: 'Guardar cambios',
    action: async () => {
      await updateProperty(payload.id_asesor ?? editing.id_asesor, editing, await withOwner(payload));
      done(`Se guardaron los cambios de "${payload.titulo}".`);
    },
  });

  async function handleDelete() {
    await setPropertyActive(deleting, false);
    done(`"${deleting.titulo}" se eliminó y ya no aparece en el catálogo.`);
  }

  const reactivate = (p) => {
    setNotice('');
    return ask({
      title: 'Reactivar inmueble',
      icon: 'eye',
      summary: thumb(p),
      message: 'Volverá a aparecer en el catálogo de Atlantis con sus modalidades disponibles.',
      confirmLabel: 'Reactivar inmueble',
      busyLabel: 'Reactivando…',
      action: async () => {
        await setPropertyActive(p, true);
        done(`"${p.titulo}" está activo de nuevo en el catálogo.`);
      },
    });
  };

  const modals = (
    <>
      {editing && (
        <Modal title="Editar inmueble" subtitle={editing.titulo} icon="edit" onClose={closeEdit}>
          <PropertyForm advisors={advisors} excludeId={editing.id} initial={propertyToForm(editing)} submitLabel="Guardar cambios" onSubmit={handleEdit} onCancel={closeEdit} />
        </Modal>
      )}
      {deleting && (
        <Modal title="Eliminar inmueble" subtitle="Revisa antes de confirmar" icon="trash" size="sm" onClose={closeDelete}>
          <ConfirmDialog
            summary={thumb(deleting)}
            message="Dejará de aparecer en el catálogo de Atlantis. Sus negociaciones, comisiones y fotos se conservan."
            confirmLabel="Eliminar inmueble"
            busyLabel="Eliminando…"
            onConfirm={handleDelete}
            onCancel={closeDelete}
          />
        </Modal>
      )}
      {confirmDialog}
    </>
  );

  return { notice, edit: (p) => { setNotice(''); setEditing(p); }, remove: (p) => { setNotice(''); setDeleting(p); }, reactivate, modals };
}
