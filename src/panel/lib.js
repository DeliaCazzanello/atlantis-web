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

// Precio estimado de mercado: precio por m² de inmuebles comparables (mismo tipo y operación, preferiblemente
// de la misma ubicación) multiplicado por los metros del inmueble. Rango = cuartiles 25–75, no un mínimo/máximo.
// shortcut: no pondera habitaciones, baños ni estado, y usa precios de oferta (no de cierre); mejorar con regresión si hay >200 inmuebles.
export const MIN_COMPARABLES = 3;

const quantile = (sorted, q) => {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.ceil(pos)] - sorted[lo]) * (pos - lo);
};

// comparables: filas de inmueble con inmueble_modalidad. Devuelve null si faltan datos o comparables.
export function estimatePrice({ tipo, ubicacion, metros, operacion, excludeId }, comparables) {
  if (!(metros > 0)) return null;
  const perM2 = (list) => list.flatMap((c) => {
    const price = Number((c.inmueble_modalidad ?? []).find((m) => m.tipo_operacion === operacion)?.precio);
    return c.id !== excludeId && c.tipo === tipo && c.metros_cuadrados > 0 && price > 0
      ? [{ ubicacion: c.ubicacion, value: price / c.metros_cuadrados }] : [];
  });
  const all = perM2(comparables);
  const zone = normalizeText(ubicacion ?? '');
  const sameZone = zone ? all.filter((c) => normalizeText(c.ubicacion ?? '') === zone) : [];
  const basis = sameZone.length >= MIN_COMPARABLES ? 'zona' : 'tipo';
  const used = (basis === 'zona' ? sameZone : all).map((c) => c.value).sort((a, b) => a - b);
  if (used.length < MIN_COMPARABLES) return null;
  const at = (q) => Math.round(quantile(used, q) * metros);
  return { estimate: at(0.5), low: at(0.25), high: at(0.75), count: used.length, basis };
}

// Compara el precio escrito con el rango estimado: 'bajo' | 'dentro' | 'alto'.
export const priceVerdict = (price, { low, high }) => (price < low ? 'bajo' : price > high ? 'alto' : 'dentro');

// Captadores posibles de un inmueble: los asesores y el CEO (que también capta); el CEO se distingue en el nombre.
export const isCaptador = (u) => u.rol === 2 || u.rol === 4;
export const captadorName = (u) => (u.rol === 4 ? `${u.nombre} (CEO)` : u.nombre);
export const captadorOf = (users, id) => { const u = users.find((x) => x.id === id); return u ? captadorName(u) : 'Sin asesor'; };
