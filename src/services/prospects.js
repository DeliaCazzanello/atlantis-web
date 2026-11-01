import { PROSPECTS, PROPERTIES } from '../data/mock';

export async function getProspects() {
  return PROSPECTS;
}

// Perfil con los inmuebles guardados ya resueltos (en Supabase será un join).
export async function getProspectProfile(id) {
  const prospect = PROSPECTS.find((p) => p.id === id);
  if (!prospect) return null;
  return { ...prospect, savedProperties: PROPERTIES.filter((p) => prospect.saved.includes(p.id)) };
}
