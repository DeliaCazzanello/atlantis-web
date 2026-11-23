import supabase from '../supabase/client';

// Guarda los filtros de una búsqueda del cliente (tal como van en la URL). id_cliente lo pone la base.
export async function saveSearch(filters) {
  const { error } = await supabase.from('busqueda').insert({ parametros_filtro: filters, fecha_hora: new Date().toISOString() });
  if (error) throw error;
}
