// Looks for solutions with fewer pieces. node tools/solve.mjs <puzzle> [seconds] [seed]
// Starts from the known solution in tests/solutions.js and keeps changing tiles.
import { PUZZLES, byId } from '../js/puzzles.js';
import { check, padAt, isHole, cellsOf } from '../js/floor.js';
import { SOLUTIONS } from '../tests/solutions.js';

const [, , id, secs = 10, seed = 1, goal = 'few'] = process.argv, z = byId[id];
let s = +seed * 7919; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const free = [...Array(cellsOf(z)).keys()].filter(i => !padAt(z, i) && !isHole(z, i));
const inks = ['.', ...('n' in z.stock ? ['n'] : []), ...('p' in z.stock ? ['p'] : []), ...('m' in z.stock ? ['m'] : [])];
// Lower is better. goal 'few' wants few pieces, 'bright' the most current.
function cost(d) {
  const r = check(z, d); let c = r.over.length * 8 + (r.tangled ? 5 : 0), dim = Infinity;
  for (const k of r.cases) { c += k.waste >= (z.spare ?? 1) ? 4 : 0; }
  r.cases.forEach((k, i) => { for (const l of z.lamps) { const w = z.cases[i].want[l.id], I = k.light[l.id]; if (w) { c += 12 * Math.max(0, 1 - I * w / z.need); dim = Math.min(dim, I * w); } else c += 6 * Math.min(1, Math.max(0, Math.abs(I) - (z.dark ?? z.need * 0.1))); } });
  return { c: c + (goal === 'few' ? r.used.all * 0.25 : -dim * 4), ok: r.ok, all: r.used.all, dim };
}
const start = SOLUTIONS[id] || { floor: '.'.repeat(cellsOf(z)), gate: '.'.repeat(cellsOf(z)) };
let at = start, now = cost(at), best = now.ok ? { d: at, ...now } : null; const t0 = Date.now(), T = secs * 1000;
while (Date.now() - t0 < T) {
  const k = (Date.now() - t0) / T % 0.25 * 4, heat = 2.2 * (1 - k) ** 2 + 0.03, f = [...at.floor], g = [...at.gate];
  for (let n = 1 + (rnd() * 3 | 0); n--;) { const i = free[rnd() * free.length | 0]; if ('g' in z.stock && rnd() < 0.3) g[i] = g[i] === 'g' ? '.' : 'g'; else f[i] = inks[rnd() * inks.length | 0]; if (rnd() < 0.25) { const j = free[rnd() * free.length | 0]; [f[i], f[j]] = [f[j], f[i]]; } }
  const d = { floor: f.join(''), gate: g.join('') }, c = cost(d);
  if (c.c < now.c || rnd() < Math.exp((now.c - c.c) / heat)) { at = d; now = c; }
  if (c.ok && (!best || (goal === 'few' ? c.all < best.all || (c.all === best.all && c.dim > best.dim) : c.dim > best.dim))) best = { d, ...c };
}
const w = z.map[0].length, rows = x => x.match(new RegExp(`.{${w}}`, 'g')).join('/');
console.log(id, best ? `pieces ${best.all} dimmest ${best.dim.toFixed(2)} (need ${z.need})\n  ${rows(best.d.floor)}\n  ${rows(best.d.gate)}` : 'none');
