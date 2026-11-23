import supabase from '../supabase/client';
import { authError } from './auth';
import { compressImage } from './images';

// Bucket público de fotos.
const BUCKET = 'inmuebles';

// fotos: File nuevos o URLs ya guardadas. Devuelve todas como URLs, la primera es la portada.
function uploadPhotos(advisorId, fotos) {
  return Promise.all(fotos.map(async (foto, i) => {
    if (typeof foto === 'string') return foto;
    const file = await compressImage(foto);
    // la política de Storage solo deja escribir en la carpeta del asesor
    const path = `${advisorId}/${Date.now()}-${i}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file);
    if (error) throw authError(`No se pudo subir "${foto.name}". Usa fotos JPG, PNG o WebP.`);
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }));
}

// Borra las fotos que ya no se usan; si falla solo sobra un archivo.
async function removePhotos(urls) {
  const marker = `/object/public/${BUCKET}/`;
  const paths = urls.filter((url) => url.includes(marker)).map((url) => decodeURIComponent(url.split(marker)[1]));
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}

// Registra un inmueble con sus precios y fotos. payload: lo que arma PropertyForm.
export async function createProperty(advisorId, { imagenes: fotos, modalidades, ...fields }) {
  const imagenes = await uploadPhotos(advisorId, fotos);
  const { data, error } = await supabase
    .from('inmueble')
    .insert({ ...fields, imagenes, id_asesor: advisorId })
    .select('id')
    .single();
  if (error) throw error;
  const { error: priceError } = await supabase
    .from('inmueble_modalidad')
    .insert(modalidades.map((m) => ({ ...m, estado_comercial: 'Disponible', id_inmueble: data.id })));
  if (priceError) {
    // sin precios quedaría a medias: se borra
    await supabase.from('inmueble').delete().eq('id', data.id);
    throw priceError;
  }
}

// Edita datos, fotos y precios. property: el de fetchProperties.
export async function updateProperty(advisorId, property, { imagenes: fotos, modalidades, ...fields }) {
  const imagenes = await uploadPhotos(advisorId, fotos);
  const { data: updated, error } = await supabase
    .from('inmueble')
    .update({ ...fields, imagenes })
    .eq('id', property.id)
    .select('id');
  if (error) throw error;
  if (!updated.length) throw authError('No tienes permiso para cambiar este inmueble.');

  // Precios: actualiza el existente, agrega el nuevo y borra el quitado (nunca queda sin precio).
  const { data: current, error: currentError } = await supabase
    .from('inmueble_modalidad')
    .select('id, tipo_operacion')
    .eq('id_inmueble', property.id);
  if (currentError) throw currentError;
  for (const m of modalidades) {
    const same = current.find((c) => c.tipo_operacion === m.tipo_operacion);
    const { error: priceError } = same
      ? await supabase.from('inmueble_modalidad').update({ precio: m.precio }).eq('id', same.id)
      : await supabase.from('inmueble_modalidad').insert({ ...m, estado_comercial: 'Disponible', id_inmueble: property.id });
    if (priceError) throw priceError;
  }
  const removed = current.filter((c) => !modalidades.some((m) => m.tipo_operacion === c.tipo_operacion)).map((c) => c.id);
  if (removed.length) {
    const { error: removeError } = await supabase.from('inmueble_modalidad').delete().in('id', removed);
    if (removeError) throw removeError;
  }
  await removePhotos(property.images.filter((url) => !imagenes.includes(url)));
}

// Desactiva: sale del catálogo pero conserva negociaciones y favoritos. Se reactiva desde el dashboard.
export async function deactivateProperty(property) {
  const { data, error } = await supabase.from('inmueble').update({ activo: false }).eq('id', property.id).select('id');
  if (error) throw error;
  if (!data.length) throw authError('No tienes permiso para cambiar este inmueble.');
}
