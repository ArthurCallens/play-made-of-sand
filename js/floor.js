// The electricity of the silicon floor. Pure functions: no DOM, no three.js.
//
// The player draws on a grid. Every tile is a small square of material, and the
// solver works out the voltage on each one, like a real circuit simulator does.
// So any shape works or fails by itself. Nothing here knows the "right" answer.
//
// floor: one character per tile. '.' bare, 'n' blue silicon, 'p' pink silicon, 'm' metal.
// gate:  one character per tile. 'g' where a gate line runs over it.
//
// Rules, all from the textbook, a little simplified:
//   R = R0 * length / width   a tile is one square, and pink counts double
//   p over n conducts one way and costs 0.7 V
//   under a gate the silicon is a switch: n is on when the gate is high, p when it is low

export const R0 = 0.2;        // kilo-ohm per square of blue silicon
export const DROP = 0.7;
const P_SLOWER = 2, METAL = 0.004, LEAK = 1e-7;

export const cellsOf = z => z.map.length * z.map[0].length;
export const padAt = (z, i) => { const w = z.map[0].length, ch = z.map[(i / w) | 0][i % w]; return ch === '.' || ch === '#' ? null : ch; };
export const isHole = (z, i) => { const w = z.map[0].length; return z.map[(i / w) | 0][i % w] === '#'; };
export const isInput = ch => ch === 'A' || ch === 'B';
export const blank = z => ({ floor: '.'.repeat(cellsOf(z)), gate: '.'.repeat(cellsOf(z)) });
export function around(z, i) {
  const w = z.map[0].length, h = z.map.length, c = i % w, r = (i / w) | 0, out = [];
  if (c) out.push(i - 1); if (c < w - 1) out.push(i + 1); if (r) out.push(i - w); if (r < h - 1) out.push(i + w); return out;
}

// What a drawing uses.
export function used(d) {
  const u = { n: 0, p: 0, m: 0, g: 0 };
  for (const ch of d.floor) if (ch !== '.') u[ch]++;
  for (const ch of d.gate) if (ch === 'g') u.g++;
  u.all = u.n + u.p + u.m + u.g; return u;
}

// Which input drives each piece of gate line: 'A', 'B', 'AB' (they touch) or ''.
export function lines(z, d) {
  const n = cellsOf(z), on = i => d.gate[i] === 'g' || isInput(padAt(z, i)), seen = Array(n).fill(null);
  for (let s = 0; s < n; s++) {
    if (seen[s] !== null || !on(s)) continue;
    const group = [s], names = new Set(); seen[s] = '';
    for (let k = 0; k < group.length; k++) { const p = padAt(z, group[k]); if (isInput(p)) names.add(p); for (const j of around(z, group[k])) if (on(j) && seen[j] === null) { seen[j] = ''; group.push(j); } }
    const name = [...names].sort().join(''); for (const i of group) seen[i] = name;
  }
  return seen;
}

function gauss(A, b) {
  const n = b.length;
  for (let k = 0; k < n; k++) {
    // The matrix is symmetric and diagonally dominant, so no pivoting is needed.
    const p = A[k][k];
    for (let i = k + 1; i < n; i++) { const f = A[i][k] / p; if (!f) continue; const a = A[i], q = A[k]; for (let j = k; j < n; j++) a[j] -= f * q[j]; b[i] -= f * b[k]; }
  }
  for (let k = n - 1; k >= 0; k--) { let s = b[k]; for (let j = k + 1; j < n; j++) s -= A[k][j] * b[j]; b[k] = s / A[k][k]; }
  return b;
}

// Runs one situation. `now` holds the inputs (A, B: 0 or 1) and flip: 1 when the battery is turned round.
export function run(z, d, now = {}, wires = lines(z, d)) {
  const n = cellsOf(z), id = Array(n).fill(-1), cell = [], kind = [], res = [], off = [];
  for (let i = 0; i < n; i++) {
    const pad = padAt(z, i), ch = d.floor[i]; if (isInput(pad) || (!pad && ch === '.')) continue;
    id[i] = cell.length; cell.push(i); const k = pad ? 'm' : ch, r = k === 'm' ? METAL : R0 * (k === 'p' ? P_SLOWER : 1); let o = false;
    if (k !== 'm' && d.gate[i] === 'g') { const w = wires[i], v = w?.length === 1 ? now[w] || 0 : null; o = v === null || (k === 'n' ? v === 0 : v === 1); }
    kind.push(k); res.push(r); off.push(o);
  }
  const N = cell.length, high = z.volt, edges = [], diodes = [];
  for (let a = 0; a < N; a++) for (const j of around(z, cell[a])) {
    const b = id[j]; if (b <= a) continue; const g = 2 / (res[a] + res[b]);
    if (off[a] || off[b]) edges.push({ a, b, g: LEAK });
    else if (kind[a] !== kind[b] && kind[a] !== 'm' && kind[b] !== 'm') { const e = { a: kind[a] === 'p' ? a : b, b: kind[a] === 'p' ? b : a, g, on: false }; diodes.push(e); edges.push(e); }
    else edges.push({ a, b, g });
  }
  // Pads that hang on the battery. '+' and '-' are fixed, 'X' and 'Y' swap when it is flipped.
  const level = { '+': high, '-': 0, X: now.flip ? 0 : high, Y: now.flip ? high : 0 }, G = 1 / 0.02, src = [];
  const node = {}; for (let a = 0; a < N; a++) { const p = padAt(z, cell[a]); if (!p) continue; if (p in level) src.push({ a, v: level[p] }); else node[p] = a; }
  // A lamp leg is a pad on the floor, or a battery terminal named directly.
  const leg = s => (s in node ? { a: node[s] } : { v: level[s] });
  const lamps = z.lamps.map(l => ({ ...l, p: leg(l.a), q: leg(l.b), g: 1 / (l.ohm ?? 1) }));
  let V = [];
  for (let round = 0; round < 200; round++) {
    const A = Array.from({ length: N }, () => new Float64Array(N)), b = new Float64Array(N);
    for (let a = 0; a < N; a++) A[a][a] = 1e-11;
    const tie = (x, y, g, e = 0) => { A[x][x] += g; A[y][y] += g; A[x][y] -= g; A[y][x] -= g; b[x] += g * e; b[y] -= g * e; };
    const pin = (x, g, v) => { A[x][x] += g; b[x] += g * v; };
    for (const e of edges) 'on' in e ? (e.on ? tie(e.a, e.b, e.g, DROP) : tie(e.a, e.b, LEAK)) : tie(e.a, e.b, e.g);
    for (const s of src) pin(s.a, G, s.v);
    for (const l of lamps) { const P = 'a' in l.p, Q = 'a' in l.q; if (P && Q) tie(l.p.a, l.q.a, l.g); else if (P) pin(l.p.a, l.g, l.q.v); else if (Q) pin(l.q.a, l.g, l.p.v); }
    V = gauss(A, b);
    // A diode switches on when it is pushed forward, and off when its current would run back.
    const wrong = diodes.filter(e => e.on !== V[e.a] - V[e.b] > DROP); if (!wrong.length) break;
    for (const e of round < 20 ? wrong : wrong.slice(0, 1)) e.on = !e.on;
  }
  const volts = l => ('a' in l ? V[l.a] : l.v), light = {}; let through = 0;
  for (const l of lamps) { light[l.id] = (volts(l.p) - volts(l.q)) * l.g; through += Math.abs(light[l.id]); }
  const flow = Array.from({ length: n }, () => [0, 0]), w = z.map[0].length;
  for (const e of edges) {
    const cur = 'on' in e ? (e.on ? (V[e.a] - V[e.b] - DROP) * e.g : 0) : e.g === LEAK ? 0 : (V[e.a] - V[e.b]) * e.g, i = cell[e.a], j = cell[e.b], dc = j % w - i % w, dr = ((j / w) | 0) - ((i / w) | 0);
    for (const k of [i, j]) { flow[k][0] += cur * dc / 2; flow[k][1] += cur * dr / 2; }
  }
  const out = src.reduce((s, x) => s + Math.max(0, (x.v - V[x.a]) * G), 0) + lamps.reduce((s, l) => s + ('v' in l.p ? Math.max(0, light[l.id]) : 0), 0);
  const volt = Array(n).fill(null), dark = Array(n).fill(false); cell.forEach((i, a) => { volt[i] = V[a]; dark[i] = off[a]; });
  // How much current enters the floor at each pad, for the electrons on the copper wires.
  const pads = {}; for (const x of src) pads[cell[x.a]] = (x.v - V[x.a]) * G; for (const l of lamps) { if ('a' in l.p) pads[cell[l.p.a]] = (pads[cell[l.p.a]] || 0) - light[l.id]; if ('a' in l.q) pads[cell[l.q.a]] = (pads[cell[l.q.a]] || 0) + light[l.id]; }
  const borders = diodes.map(e => ({ p: cell[e.a], n: cell[e.b], on: e.on && (V[e.a] - V[e.b] - DROP) * e.g > 0.005, v: V[e.a] - V[e.b] }));
  return { light, borders, flow, volt, off: dark, pads, waste: Math.max(0, out - through) };
}

// Does the drawing do what every situation of the puzzle asks?
export function check(z, d) {
  const wires = lines(z, d), u = used(d);
  const cases = z.cases.map(c => {
    const s = run(z, d, c.now, wires); let ok = s.waste < (z.spare ?? 1), wrong = null;
    for (const l of z.lamps) { const I = s.light[l.id], want = c.want[l.id]; const good = want ? I * want >= z.need : Math.abs(I) <= (z.dark ?? z.need * 0.1); if (!good) { ok = false; wrong ??= { lamp: l.id, want, I }; } }
    return { ...s, ok, wrong };
  });
  const over = Object.keys(z.stock).filter(k => u[k] > z.stock[k]);
  return { cases, used: u, over, tangled: wires.some(x => x?.length > 1), ok: cases.every(c => c.ok) && !over.length };
}
