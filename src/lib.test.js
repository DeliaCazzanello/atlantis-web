import fs from 'fs';
import path from 'path';
import { buildProspect, searchToCriteria, recommendProperties, filterProperties, filterProspects, scoreLevel, formatPrice, uniqueZones } from './lib';

const home = (id, over = {}) => ({ id, title: `Casa ${id}`, type: 'Casa', zone: 'Alta Vista', rooms: 3, baths: 2, area: 100, prices: { venta: 200000 }, photo: 'x.jpg', ...over });
const ana = { id: 'c1', name: 'Ana' };

test('prospecto: guardó un inmueble del asesor, aunque no coincida con nada', () => {
  const p = buildProspect(ana, { favoriteIds: ['a'] }, [home('a')]);
  expect(p.savedProperties.map((x) => x.id)).toEqual(['a']);
  expect(p.recommendations).toEqual([]);
  expect(scoreLevel(p.score).key).toBe('baja');
});

test('prospecto: basta un inmueble que coincida con dos o más preferencias; con una sola no', () => {
  const props = [home('a'), home('b', { type: 'Local', zone: 'Castillito', rooms: 1 })];
  const two = buildProspect(ana, { prefs: { type: 'Casa', zone: 'Otra', rooms: 9, baths: null, budget: [null, null] } }, props);
  expect(two).toBeNull(); // solo el tipo coincide
  const p = buildProspect(ana, { prefs: { type: 'Casa', zone: 'Alta Vista', rooms: 9, baths: null, budget: [null, null] } }, props);
  expect(p.recommendations).toMatchObject([{ id: 'a', matches: ['Tipo', 'Zona'], percent: 67, specs: '3 Habs, 2 Baños, 100 M²' }]);
});

test('prospecto: una búsqueda guardada también lo califica y suma al puntaje', () => {
  const searches = [{ id: 's', filters: searchToCriteria({ tipo: 'Casa', zona: 'Alta Vista' }) }];
  const p = buildProspect(ana, { searches }, [home('a')]);
  expect(p.recommendations[0].percent).toBe(100);
  expect(p.score).toBe(55); // 50 por coincidencia total + 5 por una búsqueda
  expect(p.preferences).toEqual({ budget: [null, null] });
});

test('al cambiar las preferencias, las búsquedas anteriores ya no recomiendan', () => {
  const searches = [{ id: 's', filters: searchToCriteria({ tipo: 'Casa', zona: 'Alta Vista' }) }];
  const prefs = { type: 'Apartamento', zone: null, rooms: null, baths: null, budget: [null, null] };
  expect(buildProspect(ana, { prefs, searches }, [home('a')]).recommendations).toEqual([]);
});

test('ni preferencias, ni búsquedas, ni guardados: no es prospecto', () => {
  expect(buildProspect(ana, {}, [home('a')])).toBeNull();
});

test('filtra prospectos por nombre, nivel y orden', () => {
  const all = [{ name: 'Jennifer', score: 94 }, { name: 'Carlos', score: 68 }, { name: 'Ana', score: 30 }];
  expect(filterProspects(all, { query: 'jenn' }).map((p) => p.score)).toEqual([94]);
  expect(filterProspects(all, { level: 'media' }).map((p) => p.score)).toEqual([68]);
  expect(filterProspects(all, { order: 'asc' }).map((p) => p.score)).toEqual([30, 68, 94]);
});

test('filtra inmuebles: vacío no filtra, habitaciones mínimas y presupuesto por operación', () => {
  const list = [
    { type: 'Casa', zone: 'Alta Vista', rooms: 4, baths: 3, prices: { venta: 100000 } },
    { type: 'Apartamento', zone: 'Castillito', rooms: 2, baths: 1, prices: { alquiler: 500, venta: 90000 } },
  ];
  expect(filterProperties(list, {})).toHaveLength(2);
  expect(filterProperties(list, { tipo: 'Casa', zona: 'Alta Vista' })).toEqual([list[0]]);
  expect(filterProperties(list, { hab: '3' })).toEqual([list[0]]);
  expect(filterProperties(list, { max: '1000' })).toEqual([list[1]]);
  expect(filterProperties(list, { min: '95000', max: '200000' })).toEqual([list[0]]);
});

test('zonas: una sola escritura por zona y el filtro ignora tildes', () => {
  expect(uniqueZones(['Las Peonías', 'las peonias', 'Las Peonías', 'Alta Vista', ' '])).toEqual(['Alta Vista', 'Las Peonías']);
  expect(filterProperties([{ zone: 'Terrazas del Caroní', rooms: 1, baths: 1, prices: { venta: 1 } }], { zona: 'caroni' })).toHaveLength(1);
});

test('recomendados: coinciden con al menos 2 preferencias, los de más coincidencias primero', () => {
  const a = { type: 'Casa', zone: 'Alta Vista', rooms: 3, baths: 2, prices: { venta: 100000 } };
  const b = { type: 'Casa', zone: 'Castillito', rooms: 1, baths: 1, prices: { venta: 900000 } };
  const c = { type: 'Local', zone: 'Castillito', rooms: 1, baths: 1, prices: { venta: 900000 } };
  const prefs = { type: 'Casa', zone: 'alta vista', rooms: 3, baths: null, budget: [null, 200000] };
  expect(recommendProperties([c, b, a], prefs)).toEqual([a]); // b cumple solo el tipo y c ninguna → fuera
  expect(recommendProperties([c, b, a], { ...prefs, zone: '', rooms: null, budget: [null, null] })).toEqual([b, a]); // una sola preferencia: basta con cumplirla
  expect(recommendProperties([a], null)).toEqual([]);
});

test('niveles y precios', () => {
  expect([94, 68, 30].map((s) => scoreLevel(s).label)).toEqual(['Alta', 'Media', 'Baja']);
  expect(formatPrice(100000)).toBe('$100.000');
});

test('solo la capa services/ importa los datos', () => {
  const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  const offenders = files(__dirname)
    .filter((f) => /\.js$/.test(f) && !f.includes(`${path.sep}services${path.sep}`) && !/\.test\.js$/.test(f))
    .filter((f) => /from ['"].*data\/mock['"]/.test(fs.readFileSync(f, 'utf8')));
  expect(offenders).toEqual([]);
});
