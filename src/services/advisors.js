import { ADVISORS, PROPERTIES } from '../data/mock';

export async function getAdvisors({ limit } = {}) {
  return ADVISORS.slice(0, limit);
}

// Perfil público del asesor con los inmuebles que publica.
export async function getAdvisor(id) {
  const advisor = ADVISORS.find((a) => a.id === id);
  return advisor ? { ...advisor, properties: PROPERTIES.filter((p) => p.advisorId === id) } : null;
}
