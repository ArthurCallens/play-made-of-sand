// How large, fast and economical the player's own processor is. Pure functions: no DOM, no three.js.
// It is a simple model, but it follows the real reasons: a signal has to pass all gates of the longest road in one tick,
// and every piece of silicon has to be filled and emptied.
import { BLOCKS, LEVELS, gates, levelById, parts } from './logic.js';
import { LOGIC } from './designs.js';
import { used } from './floor.js';
import { byId } from './puzzles.js';

const NO = -Infinity, RIPPLE = { plus: 4, less: 4 }, best = byId.nand.best;
// through: from each input to the outputs. out: from what a block remembers to its outputs. into: from each input to what it remembers.
const BASE = { nand: [1, NO, NO], one: [NO, 0, NO], rom: [2, NO, NO], orders: [2, NO, NO], flip: [NO, 2, 4], mem: [4, NO, NO] }, most = l => Math.max(NO, ...l);
function road(b, done, seen) {
  if (seen.has(b)) return seen.get(b); const pins = BLOCKS[b].in, { four } = BLOCKS[b], k = RIPPLE[b] || 1; let r;
  if (BASE[b]) { const [t, out, into] = BASE[b]; r = { through: pins.map(() => t), out, into: pins.map(() => into) }; }
  // Four copies side by side. When a carry goes from one to the next, the road is four times as long.
  else if (four) { const x = road(four, done, seen), per = l => (l.length === pins.length ? l : pins.map(() => most(l))); r = { through: per(x.through).map(n => n * k), out: x.out, into: per(x.into) }; }
  else r = roads(done[b] || LOGIC[b], levelById[b], done, seen);
  seen.set(b, r); return r;
}
export function roads(d, lv, done = {}, seen = new Map()) {
  // For every wire: how long the road is from each input, and last, from something that remembers.
  const N = lv.in.length, none = Array(N + 1).fill(NO), memo = new Map(), kid = c => road(d.chips[c], done, seen), max = (a, b) => a.map((x, i) => Math.max(x, b[i]));
  const at = (src, way) => {
    if (!src) return none; if (!src.includes(':')) return none.map((_, i) => (lv.in[i] === src ? 0 : NO)); const c = +src.split(':')[0]; if (memo.has(c)) return memo.get(c); if (way.includes(c) || !d.chips[c]) return none;
    const k = kid(c); let r = none.map((_, i) => (i === N ? k.out : NO)); k.through.forEach((n, i) => { if (n !== NO) r = max(r, at(d.wires[`${c}.${i}`], [...way, c]).map(x => x + n)); }); memo.set(c, r); return r;
  };
  const ends = lv.out.map(o => at(d.wires[o], [])).reduce(max, none); let to = none;
  d.chips.forEach((b, c) => { if (b) kid(c).into.forEach((n, i) => { if (n !== NO) to = max(to, at(d.wires[`${c}.${i}`], []).map(x => x + n)); }); });
  return { through: ends.slice(0, N), out: ends[N], into: to.slice(0, N), tick: to[N], long: Math.max(...ends, ...to) };
}

// What the player learned to build after the processor, and what it does for it. The factors are rounded from real chips.
export const UPGRADES = [
  { id: 'fin', name: 'Fins', text: 'Transistors that stand up are smaller, and they leak less.', size: 0.6, speed: 1.3, power: 0.6 },
  { id: 'sheet', name: 'Nanosheets', text: 'The gate goes all the way around, so less voltage is enough.', size: 0.75, speed: 1.15, power: 0.7 },
  { id: 'cfet', name: 'Stacked transistors', text: 'Blue stands on top of pink, so a gate takes about half the room.', size: 0.55 },
  { id: 'flow', name: 'Pipeline', text: 'Four orders are on their way at the same time.', speed: 3 },
  { id: 'guess', name: 'Guessing jumps', text: 'The pipeline hardly ever has to start again.', speed: 1.2 },
  { id: 'hit', name: 'Cache', text: 'The processor waits for the memory much less.', speed: 1.6 },
  { id: 'ready', name: 'Orders that go early', text: 'An order that has its numbers does not wait for the others.', speed: 1.4 },
  { id: 'doze', name: 'Sleep', text: 'Parts without work are switched off.', power: 0.6 },
];
const all = (list, k) => list.reduce((n, u) => n * (u[k] || 1), 1);
// Works out the processor from the save. A block that was never built counts as the best one I know.
export function specs(done) {
  const id = done.big ? 'big' : 'cpu', d = done[id] || LOGIC[id], pieces = done.nand ? used(done.nand).all : best, own = UPGRADES.filter(u => done[u.id]);
  const n = gates(d, done), long = roads(d, levelById[id], done).tick, ps = 12 * pieces / best;
  const clock = 1000 / (long * ps) * all(own, 'speed'), size = n * pieces * 0.0004 * all(own, 'size'), power = n * pieces * 1.3e-3 * 1000 / (long * ps) * all(own, 'power');
  return { id, built: !!done[id], gates: n, pieces, long, speed: clock, size, power, own: own.map(u => u.id) };
}
// The same processor when all of its parts are as good as I can make them.
export function ideal(done) { const d = { ...done }; for (const k in LOGIC) if (d[k]) d[k] = LOGIC[k]; delete d.nand; if (!done.big) delete d.big; return specs(d); }
// Which earlier work would help this processor most.
export function wins(done) {
  const now = specs(done), d = done[now.id] || LOGIC[now.id], list = Object.keys(parts(d, done)).filter(b => b !== 'nand').concat(now.id, 'nand').filter(b => done[b]);
  return list.map(id => { const next = { ...done }; if (id === 'nand') delete next.nand; else next[id] = LOGIC[id]; const s = specs(next); return { id, faster: s.speed / now.speed - 1, smaller: 1 - s.size / now.size }; }).filter(w => w.faster >= -0.001 && w.faster + w.smaller > 0.004).sort((a, b) => b.faster + b.smaller - a.faster - a.smaller);
}
// What a change in the save did for the processor, in words. Nothing if it is another processor, or if nobody would notice.
export function change(a, b) {
  if (!a.built || a.id !== b.id) return ''; const say = (x, y, up, down) => { const p = Math.round(100 * Math.abs(y / x - 1)); return p ? `${p}% ${y > x ? up : down}` : ''; };
  const l = [say(a.speed, b.speed, 'faster', 'slower'), say(a.size, b.size, 'larger', 'smaller'), say(a.power, b.power, 'more power use', 'less power use')].filter(Boolean);
  return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '';
}
export const nice = { speed: s => (s >= 1 ? `${s.toFixed(1)} billion` : `${Math.round(s * 1000)} million`), size: s => (s >= 10 ? Math.round(s) : s.toFixed(s < 1 ? 2 : 1)), power: s => (s >= 10 ? Math.round(s) : s.toFixed(1)) };
