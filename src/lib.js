// Lógica de negocio pura: no conoce la fuente de datos ni React.

export const HOME = { asesor: '/prospectos', cliente: '/inicio' };

// Opciones de búsqueda y preferencias (el valor guardado es el mismo texto que se muestra).
export const PROPERTY_TYPES = ['Apartamento', 'Casa', 'Local', 'Terreno'];
export const ZONES = ['Villa Bolivia', 'Alta Vista', 'Terrazas del Caroní', 'Castillito'];

export function scoreLevel(score) {
  if (score >= 70) return { key: 'alta', label: 'Alta', mod: 'success' };
  if (score >= 40) return { key: 'media', label: 'Media', mod: 'warning' };
  return { key: 'baja', label: 'Baja', mod: 'danger' };
}

export function filterProspects(list, { query = '', level = 'todos', order = 'desc' }) {
  const q = query.trim().toLowerCase();
  return list
    .filter((p) => p.name.toLowerCase().includes(q))
    .filter((p) => level === 'todos' || scoreLevel(p.score).key === level)
    .sort((a, b) => (order === 'desc' ? b.score - a.score : a.score - b.score));
}

// Criterios vacíos no filtran; habitaciones y baños son mínimos; el presupuesto vale para cualquier operación del inmueble.
export function filterProperties(list, { tipo, zona, hab, banos, min, max } = {}) {
  return list.filter((p) =>
    (!tipo || p.type === tipo) &&
    (!zona || p.zone === zona) &&
    (!hab || p.rooms >= Number(hab)) &&
    (!banos || p.baths >= Number(banos)) &&
    Object.values(p.prices).some((price) => (!min || price >= Number(min)) && (!max || price <= Number(max))));
}

export const formatPrice = (n) => `$${n.toLocaleString('de-DE')}`;

// Etiquetas de preferencias para mostrar como chips; omite lo que el cliente dejó en "Cualquiera".
// full: incluye habitaciones y baños (perfil); sin él, solo tipo, zona y presupuesto (catálogo).
export const preferenceLabels = (p, { full = false } = {}) => [
  p.type,
  p.zone,
  full && p.rooms && `${p.rooms} Habitaciones`,
  full && p.baths && `${p.baths} Baños`,
  ...budgetLabels(p.budget[0], p.budget[1]),
].filter(Boolean);

// Etiquetas de presupuesto ("Mín. $100.000", "Máx. …"); omite los extremos vacíos.
export const budgetLabels = (min, max) =>
  [min && `Mín. ${formatPrice(Number(min))}`, max && `Máx. ${formatPrice(Number(max))}`].filter(Boolean);
