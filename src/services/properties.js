import supabase from '../supabase/client';
import { filterProperties, uniqueZones } from '../lib';
import { ADVISOR_COLUMNS, toAdvisor, toProperty } from './mappers';

// Catálogo: operaciones aún disponibles (las apartadas, vendidas o alquiladas no se ofrecen), con su asesor.
// !inner deja fuera los inmuebles sin ninguna operación disponible; uno alquilado que sigue en venta
// sale solo en venta. Los asesores van en otra consulta: no hay relación declarada.
const AVAILABLE = 'Disponible';

export async function fetchProperties({ limit, advisorId, id, ids } = {}) {
  let query = supabase
    .from('inmueble')
    .select('*, inmueble_modalidad!inner(tipo_operacion, precio, estado_comercial)')
    .eq('activo', true)
    .eq('inmueble_modalidad.estado_comercial', AVAILABLE)
    .order('id', { ascending: false });
  if (advisorId) query = query.eq('id_asesor', advisorId);
  if (id) query = query.eq('id', id);
  if (ids) query = query.in('id', ids);
  if (limit) query = query.limit(limit);
  const { data: rows, error } = await query;
  if (error) throw error;

  const advisorIds = [...new Set(rows.map((r) => r.id_asesor))];
  const { data: users, error: usersError } = advisorIds.length
    ? await supabase.from('usuario').select(ADVISOR_COLUMNS).in('id', advisorIds)
    : { data: [] };
  if (usersError) throw usersError;
  const advisors = new Map(users.map((u) => [u.id, toAdvisor(u)]));
  return rows.map((r) => toProperty(r, advisors));
}

// Zonas de los inmuebles del catálogo (mismo criterio que fetchProperties).
// shortcut: una fila por inmueble; pasar a vista o RPC si crece.
export async function getZones() {
  const { data, error } = await supabase
    .from('inmueble')
    .select('ubicacion, inmueble_modalidad!inner(estado_comercial)')
    .eq('activo', true)
    .eq('inmueble_modalidad.estado_comercial', AVAILABLE);
  if (error) throw error;
  return uniqueZones(data.map((r) => r.ubicacion));
}

export const getProperties = (options) => fetchProperties(options);

export async function getProperty(id) {
  if (!/^\d+$/.test(id)) return null; // un id no numérico no existe
  return (await fetchProperties({ id }))[0] ?? null;
}

// filters: { tipo, zona, hab, banos, min, max }, tal como vienen en la URL de búsqueda.
// shortcut: filtra en el navegador; pasar a la consulta si crece.
export async function searchProperties(filters) {
  return filterProperties(await fetchProperties(), filters);
}

// Filtrado colaborativo: inmuebles que guardaron los clientes que también guardaron los de partida (ver
// supabase/migrations/20261213120000_inmuebles_similares.sql). ids: uno (detalle) o todos los guardados del cliente.
// La función ya viene ordenada por similitud; aquí solo se descartan los que ya no están disponibles.
export async function getSimilarProperties(ids, limit = 4) {
  if (!ids.length) return [];
  const { data, error } = await supabase.rpc('inmuebles_similares', { p_ids: ids.map(Number), p_limite: limit * 2 });
  if (error) throw error;
  if (!data.length) return [];
  const rank = new Map(data.map((r, i) => [String(r.id_inmueble), i]));
  const found = await fetchProperties({ ids: data.map((r) => r.id_inmueble) });
  return found.sort((a, b) => rank.get(a.id) - rank.get(b.id)).slice(0, limit);
}

export async function getAdvisorProfile(advisorId) {
  return { properties: await fetchProperties({ advisorId }) };
}
