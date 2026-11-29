import supabase from '../supabase/client';
import { buildProspect, searchToCriteria } from '../lib';
import { COLUMNS as PREF_COLUMNS, fromRow as toPreferences } from './preferences';
import { fetchProperties } from './properties';

const CLIENT_PHOTO = '/img/avatar.svg'; // silueta de usuario sin foto

const rows = async (query) => {
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

const groupBy = (list, key) => list.reduce((map, row) => map.set(row[key], [...(map.get(row[key]) ?? []), row]), new Map());

const toHistory = (row) => {
  const at = new Date(row.fecha_hora);
  return {
    id: String(row.id),
    date: at.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }),
    time: at.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }),
    filters: searchToCriteria(row.parametros_filtro ?? {}),
  };
};

// Clientes activos que son prospecto de este asesor (ver buildProspect), con su perfil completo.
// shortcut: trae todos los clientes y calcula en el navegador (la API corta en 1000 filas); pasar a una RPC si crece.
export async function getProspects(advisorId) {
  const properties = await fetchProperties({ advisorId });
  if (!properties.length) return [];

  const [clients, prefRows, favorites, searches] = await Promise.all([
    rows(supabase.from('usuario').select('id, nombre, correo, telefono, foto').eq('rol', 1).eq('activo', true)),
    rows(supabase.from('preferencias').select(`id_cliente, ${PREF_COLUMNS}`).order('id', { ascending: false })),
    rows(supabase.from('favorito').select('id_cliente, id_inmueble').in('id_inmueble', properties.map((p) => Number(p.id)))),
    rows(supabase.from('busqueda').select('id, id_cliente, parametros_filtro, fecha_hora').order('fecha_hora', { ascending: false })),
  ]);

  const prefsOf = new Map(prefRows.map((r) => [r.id_cliente, r]).reverse()); // la más reciente de cada cliente
  const favoritesOf = groupBy(favorites, 'id_cliente');
  const searchesOf = groupBy(searches, 'id_cliente');

  return clients
    .map((c) => buildProspect(
      { id: c.id, name: c.nombre, email: c.correo, phone: c.telefono, photo: c.foto || CLIENT_PHOTO },
      {
        prefs: toPreferences(prefsOf.get(c.id)),
        favoriteIds: (favoritesOf.get(c.id) ?? []).map((f) => String(f.id_inmueble)),
        searches: (searchesOf.get(c.id) ?? []).map(toHistory),
      },
      properties,
    ))
    .filter(Boolean);
}

// shortcut: recalcula todos los prospectos para uno; cachear o consultar solo a ese cliente si pesa.
export async function getProspectProfile(advisorId, id) {
  return (await getProspects(advisorId)).find((p) => p.id === id) ?? null;
}
