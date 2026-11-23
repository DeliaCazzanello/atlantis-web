import supabase from '../supabase/client';
import { fetchProperties } from './properties';

// Ids de inmuebles guardados (la RLS devuelve solo los del cliente).
export async function getFavoriteIds() {
  const { data, error } = await supabase.from('favorito').select('id_inmueble');
  if (error) throw error;
  return data.map((f) => String(f.id_inmueble));
}

// id_cliente lo pone la base (auth.uid()).
export async function addFavorite(propertyId) {
  const { error } = await supabase.from('favorito').insert({ id_inmueble: Number(propertyId) });
  // 23505: ya estaba guardado.
  if (error && error.code !== '23505') throw error;
}

export async function removeFavorite(propertyId) {
  const { error } = await supabase.from('favorito').delete().eq('id_inmueble', Number(propertyId));
  if (error) throw error;
}

export async function getSavedProperties() {
  const ids = await getFavoriteIds();
  return ids.length ? fetchProperties({ ids }) : [];
}
