// Evalúa tres formas de estimar el precio con validación "leave-one-out": cada inmueble se predice
// usando todos los demás. Mide el error medio (MAE, en $) y el porcentual (MAPE).
//   1. Base: mediana general del precio por m² × metros (el método más ingenuo).
//   2. Comparables: el método de la app (estimatePrice de src/panel/lib.js).
//   3. Regresión lineal: precio ~ metros + habitaciones + baños (mínimos cuadrados con ridge mínimo).
// Uso (con el catálogo público, que la clave anon ya puede leer): node scripts/evaluar-precio.mjs
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
  .split(/\r?\n/).filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const supabase = createClient(env.REACT_APP_SUPABASE_URL, env.REACT_APP_SUPABASE_ANON_KEY);

// lib.js usa sintaxis ESM sin imports: se carga como módulo desde su texto.
const libSource = readFileSync(new URL('../src/panel/lib.js', import.meta.url), 'utf8');
const { estimatePrice } = await import(`data:text/javascript,${encodeURIComponent(libSource)}`);

const { data, error } = await supabase
  .from('inmueble')
  .select('id, tipo, ubicacion, metros_cuadrados, habitaciones, baños, inmueble_modalidad(tipo_operacion, precio)')
  .eq('activo', true);
if (error) throw error;

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// Mínimos cuadrados: resuelve (XᵀX + λI)β = Xᵀy por eliminación gaussiana (λ pequeño evita matrices singulares).
function fitLinear(rows, lambda = 1e-6) {
  const n = rows[0].x.length;
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? lambda : 0)));
  rows.forEach(({ x, y }) => x.forEach((xi, i) => { x.forEach((xj, j) => { A[i][j] += xi * xj; }); A[i][n] += xi * y; }));
  for (let c = 0; c < n; c += 1) {
    const p = A.reduce((best, _, r) => (r >= c && Math.abs(A[r][c]) > Math.abs(A[best][c]) ? r : best), c);
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r += 1) {
      if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k += 1) A[r][k] -= f * A[c][k]; }
    }
  }
  return A.map((row, i) => row[n] / row[i]);
}

for (const operacion of ['venta', 'alquiler']) {
  const items = data.flatMap((p) => {
    const price = Number(p.inmueble_modalidad?.find((m) => m.tipo_operacion === operacion)?.precio);
    return price > 0 && p.metros_cuadrados > 0 ? [{ ...p, price, rooms: p.habitaciones ?? 0, baths: p['baños'] ?? 0 }] : [];
  });
  console.log(`\n=== ${operacion}: ${items.length} inmuebles con precio y metros ===`);
  if (items.length < 8) { console.log('Muy pocos datos para evaluar (mínimo 8).'); continue; }

  const errors = { base: [], comparables: [], regresion: [] };
  items.forEach((t, i) => {
    const rest = items.filter((_, j) => j !== i);
    const record = (name, pred) => { if (pred > 0) errors[name].push({ abs: Math.abs(pred - t.price), pct: Math.abs(pred - t.price) / t.price }); };
    record('base', median(rest.map((r) => r.price / r.metros_cuadrados)) * t.metros_cuadrados);
    const est = estimatePrice({ tipo: t.tipo, ubicacion: t.ubicacion, metros: t.metros_cuadrados, operacion, excludeId: t.id }, data);
    if (est) record('comparables', est.estimate);
    const feats = (r) => [1, r.metros_cuadrados, r.rooms, r.baths];
    if (rest.length > 4) {
      const beta = fitLinear(rest.map((r) => ({ x: feats(r), y: r.price })));
      record('regresion', feats(t).reduce((s, v, k) => s + v * beta[k], 0));
    }
  });
  Object.entries(errors).forEach(([name, list]) => {
    if (!list.length) return console.log(`${name.padEnd(12)} sin predicciones`);
    const mae = list.reduce((s, e) => s + e.abs, 0) / list.length;
    const mape = (list.reduce((s, e) => s + e.pct, 0) / list.length) * 100;
    console.log(`${name.padEnd(12)} n=${String(list.length).padEnd(4)} MAE=$${Math.round(mae).toLocaleString('de-DE')}  MAPE=${mape.toFixed(1)} %`);
  });
}
