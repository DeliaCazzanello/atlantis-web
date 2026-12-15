// Regresión logística: probabilidad de que un cliente cierre una negociación.
// Datos: exporta a CSV (botón "Download CSV" del SQL editor) la primera consulta de scripts/auditoria-prospectos.sql.
// Uso: node scripts/entrenar-cierre.mjs clientes.csv
// Reparte los datos en entrenamiento (70 %) y prueba (30 %) y mide exactitud y AUC sobre la prueba.
import { readFileSync } from 'node:fs';

const MIN_PER_CLASS = 30; // con menos casos de cada clase el modelo no es confiable

const [header, ...lines] = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/);
const cols = header.split(',').map((c) => c.trim());
const bool = (v) => (['true', 't', '1'].includes(String(v).trim().toLowerCase()) ? 1 : 0);
const rows = lines.map((l) => {
  const r = Object.fromEntries(l.split(',').map((v, i) => [cols[i], v]));
  return { x: [1, Number(r.favoritos), Number(r.busquedas), bool(r.tiene_preferencias)], y: bool(r.cerro) };
});

const positives = rows.filter((r) => r.y).length;
if (Math.min(positives, rows.length - positives) < MIN_PER_CLASS) {
  console.log(`Datos insuficientes: ${positives} cerraron y ${rows.length - positives} no. Hacen falta al menos ${MIN_PER_CLASS} de cada grupo.`);
  process.exit(0);
}

// Orden aleatorio reproducible (semilla fija) para que el resultado se pueda repetir.
let seed = 42;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shuffled = [...rows].sort(() => rand() - 0.5);
const cut = Math.floor(shuffled.length * 0.7);
const [train, test] = [shuffled.slice(0, cut), shuffled.slice(cut)];

// Se estandarizan las variables (menos la constante) para que el descenso de gradiente converja.
const n = rows[0].x.length;
const mean = Array.from({ length: n }, (_, j) => train.reduce((s, r) => s + r.x[j], 0) / train.length);
const sd = Array.from({ length: n }, (_, j) => Math.sqrt(train.reduce((s, r) => s + (r.x[j] - mean[j]) ** 2, 0) / train.length) || 1);
const scale = (x) => x.map((v, j) => (j === 0 ? 1 : (v - mean[j]) / sd[j]));
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

const beta = new Array(n).fill(0);
for (let it = 0; it < 5000; it += 1) {
  const grad = new Array(n).fill(0);
  train.forEach((r) => {
    const x = scale(r.x);
    const err = sigmoid(x.reduce((s, v, j) => s + v * beta[j], 0)) - r.y;
    x.forEach((v, j) => { grad[j] += (err * v) / train.length; });
  });
  grad.forEach((g, j) => { beta[j] -= 0.1 * g; });
}

const predict = (r) => sigmoid(scale(r.x).reduce((s, v, j) => s + v * beta[j], 0));
const scored = test.map((r) => ({ p: predict(r), y: r.y }));
const accuracy = scored.filter(({ p, y }) => (p >= 0.5) === Boolean(y)).length / scored.length;
// AUC: probabilidad de que un cliente que cerró tenga más puntaje que uno que no.
const pos = scored.filter((s) => s.y);
const neg = scored.filter((s) => !s.y);
const auc = pos.flatMap((a) => neg.map((b) => (a.p > b.p ? 1 : a.p === b.p ? 0.5 : 0))).reduce((s, v) => s + v, 0) / (pos.length * neg.length);

console.log(`Entrenados ${train.length}, probados ${test.length}.`);
console.log(`Exactitud: ${(accuracy * 100).toFixed(1)} %   AUC: ${auc.toFixed(2)}  (0,5 = azar, 1 = perfecto)`);
['constante', 'favoritos', 'busquedas', 'tiene_preferencias'].forEach((name, j) => console.log(`  peso de ${name}: ${beta[j].toFixed(2)}`));
