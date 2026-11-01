import fs from 'fs';
import path from 'path';
import { filterProperties, filterProspects, scoreLevel, formatPrice } from './lib';
import { getProspects, getProspectProfile } from './services/prospects';

test('filtra prospectos por nombre, nivel y orden', async () => {
  const all = await getProspects();
  expect(filterProspects(all, { query: 'jenn' }).map((p) => p.score)).toEqual([94]);
  expect(filterProspects(all, { level: 'media' }).map((p) => p.score)).toEqual([68]);
  expect(filterProspects(all, { order: 'asc' }).map((p) => p.score)).toEqual([30, 68, 94]);
});

test('el perfil trae los inmuebles guardados resueltos', async () => {
  expect((await getProspectProfile('jennifer-bloom')).savedProperties).toHaveLength(7);
  expect(await getProspectProfile('no-existe')).toBeNull();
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
