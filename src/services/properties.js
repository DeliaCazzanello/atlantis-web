import { ADVISOR, PROPERTIES } from '../data/mock';
import { filterProperties } from '../lib';

export async function getProperties({ limit } = {}) {
  return PROPERTIES.slice(0, limit);
}

export async function getProperty(id) {
  return PROPERTIES.find((p) => p.id === id) ?? null;
}

// filters: { tipo, zona, hab, banos, min, max }, tal como vienen en la URL de búsqueda.
export async function searchProperties(filters) {
  return filterProperties(PROPERTIES, filters);
}

export async function getAdvisorProfile() {
  return { ...ADVISOR, properties: PROPERTIES };
}
