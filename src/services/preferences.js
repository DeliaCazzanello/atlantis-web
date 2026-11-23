import supabase from '../supabase/client';

export const COLUMNS = 'id, tipo_propiedad, zona_interes, habitaciones, baños, presupuesto_min, presupuesto_max';

// Fila de public.preferencias → forma que usa la app. null en un campo = "Cualquiera".
export const fromRow = (row) => row && {
  type: row.tipo_propiedad,
  zone: row.zona_interes,
  rooms: row.habitaciones,
  baths: row['baños'],
  budget: [row.presupuesto_min, row.presupuesto_max],
};

const toRow = (p) => ({
  tipo_propiedad: p.type || null,
  zona_interes: p.zone || null,
  habitaciones: p.rooms || null,
  baños: p.baths || null,
  presupuesto_min: p.budget[0] || null,
  presupuesto_max: p.budget[1] || null,
});

// La tabla no impide varias filas por cliente; se toma la más reciente. La RLS solo devuelve las propias.
async function currentRow(userId) {
  const { data, error } = await supabase
    .from('preferencias')
    .select(COLUMNS)
    .eq('id_cliente', userId)
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// null si el cliente aún no configuró preferencias.
export async function getPreferences(userId) {
  return fromRow(await currentRow(userId));
}

// Edita la fila existente o crea la primera (id_cliente lo pone la base con auth.uid()).
export async function savePreferences(userId, prefs) {
  const current = await currentRow(userId);
  const query = current
    ? supabase.from('preferencias').update(toRow(prefs)).eq('id', current.id)
    : supabase.from('preferencias').insert(toRow(prefs));
  const { data, error } = await query.select(COLUMNS).single();
  if (error) throw error;
  return fromRow(data);
}
