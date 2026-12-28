// The wires on a board.
import test from 'node:test';
import assert from 'node:assert/strict';
import { overlaps, wiring } from '../js/route.js';
import { BLOCKS, LEVELS } from '../js/logic.js';
import { LOGIC } from '../js/designs.js';

const sizes = b => [BLOCKS[b].in.length, BLOCKS[b].out.length];
test('two different wires never lie on top of each other', () => {
  for (const l of LEVELS) assert.equal(overlaps(wiring(l, LOGIC[l.id], sizes)), 0, l.id);
});
test('every wire goes from its source to its target, with square corners', () => {
  for (const l of LEVELS) { const w = wiring(l, LOGIC[l.id], sizes); assert.equal(w.reduce((n, r) => n + r.to.length, 0), Object.keys(LOGIC[l.id].wires).length, l.id); for (const r of w) for (const p of r.paths) p.slice(1).forEach(([x, z], i) => assert.ok(Math.abs(x - p[i][0]) < 1e-9 || Math.abs(z - p[i][1]) < 1e-9)); }
});
test('random boards get readable wires too', () => {
  let seed = 5; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % 65536 % n; let bad = 0; const lv = { in: ['A', 'B', 'C'], out: ['X', 'Y'] };
  for (let k = 0; k < 200; k++) { const chips = Array.from({ length: 12 }, () => (rnd(3) ? ['nand', 'mux', 'full', 'inv'][rnd(4)] : '')), src = ['A', 'B', 'C'], to = ['X', 'Y']; chips.forEach((b, c) => { if (!b) return; BLOCKS[b].out.forEach((_, i) => src.push(`${c}:${i}`)); BLOCKS[b].in.forEach((_, i) => to.push(`${c}.${i}`)); }); const wires = Object.fromEntries(to.map(t => [t, src[rnd(src.length)]])); bad += overlaps(wiring(lv, { chips, wires }, sizes)) ? 1 : 0; }
  assert.ok(bad <= 20, `${bad} of 200 full random boards have two wires on one line`);
});
