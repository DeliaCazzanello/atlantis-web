import supabase from '../supabase/client';
import { ADVISOR_COLUMNS, toAdvisor } from './mappers';
import { fetchProperties } from './properties';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Asesores activos.
export async function getAdvisors({ limit } = {}) {
  let query = supabase.from('usuario').select(ADVISOR_COLUMNS).eq('rol', 2).eq('activo', true).order('nombre');
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data.map(toAdvisor);
}

// Perfil público con sus inmuebles; null si no existe.
export async function getAdvisor(id) {
  if (!UUID.test(id)) return null;
  const { data, error } = await supabase
    .from('usuario').select(ADVISOR_COLUMNS).eq('id', id).eq('rol', 2).eq('activo', true).maybeSingle();
  if (error) throw error;
  return data ? { ...toAdvisor(data), properties: await fetchProperties({ advisorId: id }) } : null;
}
