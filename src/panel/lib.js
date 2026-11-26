// Funciones de presentación copiadas de atlantis-dashboard/src/lib.js (las que usa el panel del gestor y del CEO).

export const formatMoney = (n) => `$${Number(n ?? 0).toLocaleString('de-DE', { maximumFractionDigits: 2 })}`;
export const formatArea = (n) => `${Number(n ?? 0).toLocaleString('de-DE', { maximumFractionDigits: 2 })} m²`;

const STATUS_KEYS = {
  Vendido: 'vendido', Alquilado: 'alquilado', Apartado: 'apartado', 'En negociación': 'negociacion', Disponible: 'disponible',
};

// Estado de la tarjeta: Inactivo si salió del catálogo; si no, el estado más avanzado de sus operaciones.
export function propertyStatus({ activo = true, inmueble_modalidad: modalidades = [] }) {
  if (activo === false) return { key: 'inactivo', label: 'Inactivo' };
  const estados = modalidades.map((m) => (m.estado_comercial ?? '').trim().toLowerCase());
  const label = ['Vendido', 'Alquilado', 'Apartado', 'En negociación'].find((e) => estados.includes(e.toLowerCase())) ?? 'Disponible';
  return { key: STATUS_KEYS[label], label };
}

export const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

// --- De atlantis-dashboard/src/lib.js: opciones y comparación de ubicaciones del formulario de inmuebles ---
export const PROPERTY_TYPES = ['Apartamento', 'Casa', 'Town House', 'Local', 'Galpón', 'Terreno'];
// Sugerencias para inmueble.estatus_legal; el asesor también puede escribir otro.
export const LEGAL_STATUSES = ['Documentos en regla', 'En trámite', 'Con hipoteca', 'En sucesión'];
export const ZONES = ['Villa Bolivia', 'Alta Vista', 'Terrazas del Caroní', 'Castillito', 'Villa Betania', 'Unare'];

// Para comparar textos escritos a mano: sin tildes, sin mayúsculas y con espacios simples.
export const normalizeText = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Una sola escritura por ubicación: "Las peonias" y "Las Peonías" son la misma y queda la más usada
// (en empate, la primera de la lista). Ordenadas alfabéticamente.
export function uniqueLocations(list) {
  const groups = new Map(); // texto normalizado → { escritura: usos }
  list.forEach((raw) => {
    const text = raw?.trim().replace(/\s+/g, ' ');
    if (!text) return;
    const counts = groups.get(normalizeText(text)) ?? {};
    counts[text] = (counts[text] ?? 0) + 1;
    groups.set(normalizeText(text), counts);
  });
  return [...groups.values()]
    .map((counts) => Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0])
    .sort((a, b) => a.localeCompare(b, 'es'));
}

// La ubicación ya registrada que equivale a lo escrito, o undefined.
export const findLocation = (locations, text) => locations.find((l) => normalizeText(l) === normalizeText(text));

