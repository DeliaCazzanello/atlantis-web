// Lógica de negocio pura: no conoce la fuente de datos ni React.

export const HOME = { asesor: '/prospectos', cliente: '/inicio', gestor: '/gestor', ceo: '/gestor' };

// Opciones de búsqueda y preferencias (el valor guardado es el mismo texto que se muestra).
export const PROPERTY_TYPES = ['Apartamento', 'Casa', 'Town House', 'Local', 'Galpón', 'Terreno'];

// Para comparar textos escritos a mano: sin tildes, sin mayúsculas y con espacios simples.
export const normalizeText = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Una sola escritura por zona (la más usada), ordenadas.
export function uniqueZones(list) {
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

// La zona ya registrada que equivale a lo escrito, o undefined.
export const findZone = (zones, text) => zones.find((z) => normalizeText(z) === normalizeText(text));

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
    (!zona || normalizeText(p.zone).includes(normalizeText(zona))) &&
    (!hab || p.rooms >= Number(hab)) &&
    (!banos || p.baths >= Number(banos)) &&
    Object.values(p.prices).some((price) => (!min || price >= Number(min)) && (!max || price <= Number(max))));
}

// Cuántas preferencias cumple un inmueble (tipo, zona, hab., baños, presupuesto) y cuántas tiene el cliente.
export function matchPreferences(p, prefs) {
  const [min, max] = prefs.budget ?? [];
  const checks = [
    [prefs.type, () => p.type === prefs.type, 'Tipo'],
    [prefs.zone, () => normalizeText(p.zone).includes(normalizeText(prefs.zone)), 'Zona'],
    [prefs.rooms, () => p.rooms >= prefs.rooms, 'Hab.'],
    [prefs.baths, () => p.baths >= prefs.baths, 'Baños'],
    [min || max, () => Object.values(p.prices).some((price) => (!min || price >= min) && (!max || price <= max)), 'Presupuesto'],
  ].filter(([set]) => set);
  const hits = checks.filter(([, test]) => test());
  return { matches: hits.length, total: checks.length, labels: hits.map(([, , label]) => label) };
}

// Recomendados: cumplen 2+ preferencias (todas si solo hay una), los de más coincidencias primero.
export function recommendProperties(list, prefs) {
  if (!prefs) return [];
  return list
    .map((p) => ({ p, ...matchPreferences(p, prefs) }))
    .filter(({ matches, total }) => total > 0 && matches >= Math.min(2, total))
    .sort((a, b) => b.matches - a.matches)
    .map(({ p }) => p);
}

// Filtros de una búsqueda guardada (tal como van en la URL) → la forma de las preferencias.
export const searchToCriteria = (f) => ({
  type: f.tipo, zone: f.zona, rooms: Number(f.hab) || null, baths: Number(f.banos) || null, budget: [Number(f.min) || null, Number(f.max) || null],
});

// Un cliente es prospecto del asesor si guardó uno de sus inmuebles o si alguno coincide con al menos dos de sus
// preferencias o filtros de búsqueda (todos si solo tiene uno). Devuelve null si no lo es.
// Las recomendaciones salen de las preferencias; las búsquedas solo recomiendan a quien no las ha configurado.
// properties: inmuebles activos del asesor. searches: [{ filters }] con la forma de las preferencias.
export function buildProspect(client, { prefs, favoriteIds = [], searches = [] }, properties) {
  const savedProperties = properties.filter((p) => favoriteIds.includes(p.id));
  const found = new Map(); // id de inmueble → su mejor coincidencia
  let searchesHit = 0;
  [prefs, ...searches.map((s) => s.filters)].forEach((criteria, i) => {
    if (!criteria) return;
    const hits = properties
      .map((p) => ({ p, ...matchPreferences(p, criteria) }))
      .filter(({ matches, total }) => total > 0 && matches >= Math.min(2, total));
    if (i > 0 && hits.length) searchesHit += 1;
    if (i > 0 && prefs) return; // con preferencias, solo ellas recomiendan: el historial puede ser anterior a un cambio
    hits.forEach(({ p, matches, total, labels }) => {
      const percent = Math.round((matches / total) * 100);
      if (percent > (found.get(p.id)?.percent ?? -1)) found.set(p.id, { p, percent, labels });
    });
  });
  if (!savedProperties.length && !found.size && !searchesHit) return null;

  const recommendations = [...found.values()]
    .sort((a, b) => b.percent - a.percent)
    .map(({ p, percent, labels }) => ({
      id: p.id,
      title: p.title,
      specs: [p.rooms && `${p.rooms} Habs`, p.baths && `${p.baths} Baños`, p.area && `${p.area} M²`].filter(Boolean).join(', '),
      matches: labels,
      percent,
      photo: p.photo,
    }));
  // Hasta 50 por la mejor coincidencia, 30 por inmuebles guardados y 20 por búsquedas que coinciden.
  const score = Math.min(100, Math.round((recommendations[0]?.percent ?? 0) / 2) + Math.min(savedProperties.length, 3) * 10 + Math.min(searchesHit, 4) * 5);
  return { ...client, score, preferences: prefs ?? { budget: [null, null] }, savedProperties, recommendations, history: searches };
}

// Etiquetas de tipo, habitaciones, zona y baños de unas preferencias o filtros; omite lo vacío.
export const specLabels = (p) => [p.type, p.rooms && `${p.rooms} Hab.`, p.zone, p.baths && `${p.baths} Baños`].filter(Boolean);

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
