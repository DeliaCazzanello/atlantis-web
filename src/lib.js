// Lógica de negocio pura: no conoce la fuente de datos ni React.

export const HOME = { asesor: '/prospectos', cliente: '/inmuebles' };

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

export const formatPrice = (n) => `$${n.toLocaleString('de-DE')}`;
