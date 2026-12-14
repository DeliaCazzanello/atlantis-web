import supabase from '../supabase/client';
import { authError } from '../services/auth';
import { compressImage } from '../services/images';

// Datos del panel del gestor (rol 3) y del CEO (rol 4). Mismas consultas, políticas de la base (RLS), funciones (rpc)
// y Edge Function que usa atlantis-dashboard: el gestor y el CEO ven todo; solo el CEO cambia perfiles.

export const ROLE_LABELS = { 1: 'Cliente', 2: 'Asesor', 3: 'Gestor', 4: 'CEO' };

// Errores de las funciones de la base (raise exception → P0001) ya traen un mensaje para mostrar.
function check(error) {
  if (error?.code === 'P0001') throw authError(error.message);
  if (error) throw error;
}

export async function getUsers() {
  const { data, error } = await supabase
    .from('usuario')
    .select('id, nombre, correo, telefono, whatsapp, foto, rol, activo')
    .order('nombre');
  check(error);
  return data;
}

const PROPERTY_FIELDS = 'id, id_asesor, titulo, descripcion, tipo, ubicacion, metros_cuadrados, habitaciones, baños, imagenes, estatus_legal, activo, '
  + 'propietario:id_propietario(id, nombre, correo, telefono), '
  + 'inmueble_modalidad(id, tipo_operacion, precio, estado_comercial)';

const toProperty = (row) => ({
  ...row,
  imagenes: Array.isArray(row.imagenes) ? row.imagenes : [],
  foto: (Array.isArray(row.imagenes) && row.imagenes[0]) || '/img/house.jpg', // sin fotos, la de muestra
});

// Inventario global (activos e inactivos); con advisorId, solo los de ese asesor.
export async function getAllProperties(advisorId) {
  let query = supabase.from('inmueble').select(PROPERTY_FIELDS).order('id', { ascending: false });
  if (advisorId) query = query.eq('id_asesor', advisorId);
  const { data, error } = await query;
  check(error);
  return data.map(toProperty);
}

// Eliminar un inmueble lo desactiva: sale del catálogo pero conserva negociaciones, comisiones y favoritos.
export async function setPropertyActive(property, activo) {
  const { data, error } = await supabase.from('inmueble').update({ activo }).eq('id', property.id).select('id');
  if (error) throw error;
  if (!data.length) throw authError('No tienes permiso para cambiar este inmueble.');
}

// Invita a un asesor, gestor o CEO: le llega un correo para crear su contraseña.
// El enlace abre atlantis-web en /crear-contrasena (debe estar en las Redirect URLs de Supabase Auth).
export async function inviteUser({ nombre, correo, telefono, rol }) {
  const { error } = await supabase.functions.invoke('invitar-usuario', {
    body: { nombre, correo, telefono, rol, redirectTo: `${window.location.origin}/crear-contrasena` },
  });
  if (!error) return;
  const body = await error.context?.json?.().catch(() => null);
  throw authError(body?.error ?? 'No se pudo enviar la invitación. Revisa tu conexión e intenta de nuevo.');
}

export async function changeRole(userId, rol) {
  check((await supabase.rpc('cambiar_rol', { p_id: userId, p_rol: rol })).error);
}

// Devuelve 'eliminado' o 'desactivado': con negociaciones registradas el perfil no se borra, se desactiva.
export async function deleteUser(userId) {
  const { data, error } = await supabase.rpc('eliminar_usuario', { p_id: userId });
  check(error);
  return data;
}

export async function setUserActive(userId, activo) {
  check((await supabase.rpc('cambiar_activo_usuario', { p_id: userId, p_activo: activo })).error);
}

// Ubicaciones de los inmuebles, para sugerirlas al escribir en el formulario.
export async function getLocations() {
  const { data, error } = await supabase.from('inmueble').select('ubicacion');
  check(error);
  return data.map((row) => row.ubicacion);
}

// Registra al propietario como ficha de cliente (función registrar_cliente de la base); si el correo ya existe, no lo duplica.
export async function registerClient({ nombre, correo, telefono }) {
  const { data, error } = await supabase
    .rpc('registrar_cliente', { p_nombre: nombre.trim(), p_correo: (correo ?? '').trim().toLowerCase(), p_telefono: telefono?.trim() ?? '' })
    .single();
  check(error);
  const { ya_existia: yaExistia, ...cliente } = data;
  return { cliente, yaExistia };
}

// Clientes registrados que coinciden por nombre o correo (mínimo 2 letras), para elegir un propietario.
export async function searchClients(text) {
  const q = text.trim().toLowerCase();
  if (q.length < 2) return [];
  const { data, error } = await supabase.rpc('buscar_clientes', { p_texto: q });
  check(error);
  return data;
}

// Bucket público de fotos. Las sube a la carpeta del asesor captador (la política de Storage deja al gestor y al CEO escribir en cualquiera).
const BUCKET = 'inmuebles';

function uploadPhotos(advisorId, fotos) {
  return Promise.all(fotos.map(async (foto, i) => {
    if (typeof foto === 'string') return foto;
    const file = await compressImage(foto);
    const path = `${advisorId}/${Date.now()}-${i}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file);
    if (error) throw authError(`No se pudo subir "${foto.name}". Usa fotos JPG, PNG o WebP.`);
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }));
}

// Borra de Storage las fotos que ya no usa el inmueble; si falla solo sobra un archivo.
async function removePhotos(urls) {
  const marker = `/object/public/${BUCKET}/`;
  const paths = urls.filter((url) => url.includes(marker)).map((url) => decodeURIComponent(url.split(marker)[1]));
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}

// Edita un inmueble: datos, fotos y precios. property: el de getAllProperties (trae los ids de sus precios y sus fotos).
export async function updateProperty(advisorId, property, { fotos, modalidades, propietario, ...fields }) {
  const imagenes = await uploadPhotos(advisorId, fotos);
  const { error } = await supabase
    .from('inmueble')
    .update({ ...fields, imagenes, id_propietario: propietario.id })
    .eq('id', property.id);
  if (error) throw error;

  // Precios por operación: se actualiza el que existe, se agrega el nuevo y se borra el quitado (nunca queda sin precio).
  for (const m of modalidades) {
    const current = property.inmueble_modalidad.find((c) => c.tipo_operacion === m.tipo_operacion);
    const { error: priceError } = current
      ? await supabase.from('inmueble_modalidad').update({ precio: m.precio, estado_comercial: m.estado_comercial }).eq('id', current.id)
      : await supabase.from('inmueble_modalidad').insert({ ...m, id_inmueble: property.id });
    if (priceError) throw priceError;
  }
  const removed = property.inmueble_modalidad
    .filter((c) => !modalidades.some((m) => m.tipo_operacion === c.tipo_operacion))
    .map((c) => c.id);
  if (removed.length) {
    const { error: removeError } = await supabase.from('inmueble_modalidad').delete().in('id', removed);
    if (removeError) throw removeError;
  }
  await removePhotos(property.imagenes.filter((url) => !imagenes.includes(url)));
}

// Datos mínimos (sin propietario) de los inmuebles visibles, para estimar el precio de mercado.
export async function getComparables() {
  const { data, error } = await supabase
    .from('inmueble')
    .select('id, tipo, ubicacion, metros_cuadrados, inmueble_modalidad(tipo_operacion, precio)')
    .eq('activo', true);
  check(error);
  return data;
}
