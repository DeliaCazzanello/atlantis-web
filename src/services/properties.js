import { ADVISOR, PROPERTIES } from '../data/mock';

export async function getProperties() {
  return PROPERTIES;
}

export async function getAdvisorProfile() {
  return { ...ADVISOR, properties: PROPERTIES };
}
