import { PROSPECTS, PROPERTIES } from '../data/mock';

export async function getProspects() {
  return PROSPECTS;
}

// shortcut: identifica al cliente por nombre de sesión; con Supabase Auth se usa el id del usuario autenticado.
export async function getClientProfile(name) {
  const client = PROSPECTS.find((p) => p.name === name);
  return client ? getProspectProfile(client.id) : null;
}

// Perfil con los inmuebles guardados ya resueltos (en Supabase será un join).
export async function getProspectProfile(id) {
  const prospect = PROSPECTS.find((p) => p.id === id);
  if (!prospect) return null;
  return { ...prospect, savedProperties: PROPERTIES.filter((p) => prospect.saved.includes(p.id)) };
}
