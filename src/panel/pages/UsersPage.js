import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ActionMenu from '../components/ActionMenu';
import AsyncView from '../components/AsyncView';
import ConfirmDialog from '../components/ConfirmDialog';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import SelectField from '../components/SelectField';
import UserForm from '../components/UserForm';
import useAsync from '../hooks/useAsync';
import useConfirm from '../hooks/useConfirm';
import { initials } from '../lib';
import { changeRole, deleteUser, getUsers, inviteUser, ROLE_LABELS, setUserActive } from '../services';

// Perfiles. El gestor consulta y abre el perfil de los asesores. El CEO además invita usuarios, cambia roles,
// elimina y reactiva perfiles, igual que el administrador en atlantis-dashboard. Los perfiles de CEO no se eliminan.
// Eliminar borra al usuario; si tiene negociaciones solo lo desactiva, para conservar el historial.
export default function UsersPage({ user }) {
  const navigate = useNavigate();
  const ceo = user.role === 'ceo';
  const [version, setVersion] = useState(0);
  const state = useAsync(getUsers, [version]);
  const [rol, setRol] = useState('');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [notice, setNotice] = useState('');
  const [ask, confirmDialog] = useConfirm();
  const closeCreate = useCallback(() => setCreating(false), []);
  const closeEdit = useCallback(() => setEditing(null), []);
  const closeToggle = useCallback(() => setToggling(null), []);

  function done(message) {
    setCreating(false);
    setEditing(null);
    setToggling(null);
    setNotice(message);
    setVersion((v) => v + 1);
  }

  const start = (open) => { setNotice(''); open(); };

  const handleInvite = (values) => ask({
    title: 'Enviar invitación',
    icon: 'mail',
    message: `${values.nombre.trim()} recibirá en ${values.correo} un enlace para crear su contraseña y entrará como ${ROLE_LABELS[values.rol].toLowerCase()}.`,
    confirmLabel: 'Enviar invitación',
    busyLabel: 'Enviando…',
    action: async () => {
      await inviteUser(values);
      done(`Se envió la invitación a ${values.correo}.`);
    },
  });

  const summary = (u) => (
    <div className="po-thumb">
      <span className="po-avatar" aria-hidden="true">{initials(u.nombre)}</span>
      <div>
        <p className="po-thumb__title">{u.nombre}</p>
        <p className="po-thumb__meta">{u.correo}</p>
      </div>
    </div>
  );

  const handleRole = ({ rol: next }) => ask({
    title: 'Cambiar rol',
    icon: 'shield',
    summary: summary(editing),
    message: `${editing.nombre} pasará a ser ${ROLE_LABELS[next].toLowerCase()} y verá el panel de ese rol la próxima vez que entre.`,
    confirmLabel: 'Cambiar rol',
    busyLabel: 'Cambiando…',
    action: async () => {
      await changeRole(editing.id, next);
      done(`${editing.nombre} ahora es ${ROLE_LABELS[next].toLowerCase()}.`);
    },
  });

  async function handleDelete() {
    const result = await deleteUser(toggling.id);
    done(result === 'eliminado'
      ? `Se eliminó el perfil de ${toggling.nombre}.`
      : `${toggling.nombre} tiene negociaciones registradas: su perfil se desactivó para conservar el historial.`);
  }

  const reactivate = (u) => start(() => ask({
    title: 'Reactivar perfil',
    icon: 'eye',
    summary: summary(u),
    message: 'Podrá iniciar sesión de nuevo. Sus inmuebles siguen desactivados hasta que los reactives.',
    confirmLabel: 'Reactivar perfil',
    busyLabel: 'Reactivando…',
    action: async () => {
      await setUserActive(u.id, true);
      done(`${u.nombre} está activo de nuevo. Sus inmuebles siguen desactivados hasta que los reactives.`);
    },
  }));

  const menuItems = (u) => {
    const items = u.rol === 2 && u.activo ? [{ label: 'Ver perfil', icon: 'users', onSelect: () => navigate(`/gestor/perfiles/${u.id}`) }] : [];
    if (!ceo) return items;
    items.push({ label: 'Cambiar rol', icon: 'shield', onSelect: () => start(() => setEditing(u)) });
    if (!u.activo) items.push({ label: 'Reactivar perfil', icon: 'eye', onSelect: () => reactivate(u) });
    else if (u.rol !== 4) items.push({ label: 'Eliminar perfil', icon: 'trash', danger: true, onSelect: () => start(() => setToggling(u)) });
    return items;
  };

  return (
    <>
      <AsyncView state={state}>
        {(users) => {
          const visible = users.filter((u) => !rol || String(u.rol) === rol);
          return (
            <>
              <div className="po-page-head">
                <div>
                  <p className="po-eyebrow">Equipo</p>
                  <h1 className="po-title">Perfiles<span className="po-count">{users.filter((u) => u.activo).length}</span></h1>
                </div>
                <div className="pc-head-actions">
                  <SelectField id="f-rol" label="Rol" value={rol} onChange={setRol} options={Object.entries(ROLE_LABELS)} placeholder="Todos" />
                  {ceo && (
                    <button type="button" className="po-btn po-btn--lime" onClick={() => start(() => setCreating(true))}>
                      <Icon name="plus" size={16} strokeWidth={2.5} /> Registrar usuario
                    </button>
                  )}
                </div>
              </div>
              {notice && <p className="po-notice" role="status">{notice}</p>}

              <section className="po-card po-card--flush">
                <div className="po-table-wrap">
                  <table className="po-table">
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Correo</th>
                        <th>Teléfono</th>
                        <th>Rol</th>
                        <th className="is-actions"><span className="pu-sr-only">Opciones</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((u) => (
                        <tr key={u.id} className={u.activo ? '' : 'is-inactive'}>
                          <td>
                            <div className="po-thumb">
                              <span className="po-avatar" aria-hidden="true">{initials(u.nombre)}</span>
                              <div>
                                <p className="po-thumb__title">{u.nombre}</p>
                                {!u.activo && <p className="po-thumb__meta">Inactivo</p>}
                              </div>
                            </div>
                          </td>
                          <td>{u.correo}</td>
                          <td>{u.telefono || <span className="po-muted">—</span>}</td>
                          <td><span className={`po-badge po-badge--${u.activo ? 'disponible' : 'inactivo'}`}>{ROLE_LABELS[u.rol] ?? u.rol}</span></td>
                          <td className="is-actions">
                            {u.id !== user.id && menuItems(u).length > 0 && <ActionMenu label={u.nombre} items={menuItems(u)} />}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          );
        }}
      </AsyncView>

      {creating && (
        <Modal title="Registrar usuario" subtitle="Asesor, gestor o CEO" icon="shield" onClose={closeCreate}>
          <UserForm ceo onSubmit={handleInvite} onCancel={closeCreate} />
        </Modal>
      )}
      {editing && (
        <Modal title="Cambiar rol" subtitle={editing.nombre} icon="shield" size="sm" onClose={closeEdit}>
          <UserForm ceo initial={editing} onSubmit={handleRole} onCancel={closeEdit} />
        </Modal>
      )}
      {toggling && (
        <Modal title="Eliminar perfil" subtitle="Revisa antes de confirmar" icon="alert" size="sm" onClose={closeToggle}>
          <ConfirmDialog
            summary={summary(toggling)}
            message="Se borra su cuenta y lo que solo era suyo (inmuebles sin negociaciones, favoritos). Sus clientes no se borran: siguen registrados en Atlantis. Si tiene negociaciones, no se borra: se desactiva para conservar el historial y las comisiones."
            confirmLabel="Eliminar perfil"
            busyLabel="Eliminando…"
            onConfirm={handleDelete}
            onCancel={closeToggle}
          />
        </Modal>
      )}
      {confirmDialog}
    </>
  );
}
