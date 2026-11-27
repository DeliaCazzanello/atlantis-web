// Filas de Supabase → la forma que usan las pantallas.

// usuario no guarda el cargo; la foto es opcional (sin ella se muestra la de muestra).
export const ADVISOR_COLUMNS = 'id, nombre, correo, telefono, whatsapp, foto';
const ADVISOR_ROLE = 'Asesor Inmobiliario';
const ADVISOR_PHOTO = '/img/advisor.jpg';
const PROPERTY_PHOTO = '/img/house.jpg'; // inmuebles sin fotos

export const toAdvisor = (row) => ({
  id: row.id,
  name: row.nombre,
  role: ADVISOR_ROLE,
  title: `${ADVISOR_ROLE} en Atlantis Bienes Raíces`,
  phone: row.telefono,
  whatsapp: row.whatsapp,
  email: row.correo,
  photo: row.foto || ADVISOR_PHOTO,
});

// advisors: Map id → asesor.
export function toProperty(row, advisors) {
  const photos = row.imagenes?.length ? row.imagenes : [PROPERTY_PHOTO];
  return {
    id: String(row.id),
    title: row.titulo,
    type: row.tipo,
    zone: row.ubicacion, // la base solo guarda la ubicación en texto libre
    location: row.ubicacion,
    area: row.metros_cuadrados,
    rooms: row.habitaciones,
    baths: row['baños'],
    prices: Object.fromEntries(row.inmueble_modalidad.map((m) => [m.tipo_operacion, m.precio])),
    images: row.imagenes ?? [], // solo las fotos reales, sin la de muestra
    photo: photos[0],
    photos,
    description: row.descripcion,
    advisorId: row.id_asesor,
    contact: advisors.get(row.id_asesor) ?? toAdvisor({ id: row.id_asesor, nombre: 'Asesor Atlantis' }),
  };
}
