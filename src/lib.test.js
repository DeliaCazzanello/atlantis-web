import fs from 'fs';
import path from 'path';
import { filterProspects, scoreLevel, formatPrice } from './lib';
import { login } from './services/auth';
import { getProspects, getProspectProfile } from './services/prospects';

test('cada credencial falsa entra con su rol', async () => {
  expect((await login('asesor@atlantis.com', 'asesor123')).role).toBe('asesor');
  expect((await login(' Cliente@Atlantis.com ', 'cliente123')).role).toBe('cliente');
  expect(await login('asesor@atlantis.com', 'cliente123')).toBeNull();
});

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
