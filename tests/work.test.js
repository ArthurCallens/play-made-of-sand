// The core at work: its wires, and the example program.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, LINKS, PLACE, PROGRAM, story } from '../js/work.js';
import * as CORE from '../js/work.js';
import * as PC from '../js/machine.js';
import { RAMCHIP, SSDCHIP } from '../js/chips.js';
import { BOARDMAP, GPUCHIP, PHONECHIP } from '../js/boards.js';

const MAPS = Object.entries({ core: CORE, computer: PC, ram: RAMCHIP, ssd: SSDCHIP, board: BOARDMAP, gpu: GPUCHIP, phone: PHONECHIP });

const edge = ([x, y], [a, b, w, h]) => ((x === a || Math.abs(x - a - w) < 1e-9) && y >= b && y <= b + h) || ((Math.abs(y - b) < 1e-9 || Math.abs(y - b - h) < 1e-9) && x >= a && x <= a + w);
const segs = l => l.at.slice(1).map((p, i) => [...l.at[i], ...p]);
for (const [what, LINKS, PLACE] of MAPS.map(([k, m]) => [k, m.LINKS, m.PLACE])) test(`${what}: every wire starts and ends at the edge of its parts, and runs through no other part`, () => {
  for (const [id, l] of Object.entries(LINKS)) {
    assert.ok(edge(l.at[0], PLACE[l.from]), `${id} start`); assert.ok(edge(l.at.at(-1), PLACE[l.to]), `${id} end`);
    for (const [a, b, c, d] of segs(l)) { assert.ok(a === c || b === d, id); for (const [p, [x, y, w, h]] of Object.entries(PLACE)) assert.ok(!(Math.max(a, c) > x + 1e-9 && Math.min(a, c) < x + w - 1e-9 && Math.max(b, d) > y + 1e-9 && Math.min(b, d) < y + h - 1e-9), `${id} runs over ${p}`); }
  }
});
for (const [what, LINKS] of MAPS.map(([k, m]) => [k, m.LINKS])) test(`${what}: two wires never run on top of each other`, () => {
  const all = Object.entries(LINKS).flatMap(([id, l]) => segs(l).map(s => [id, ...s]));
  for (const [i, a, b, c, d] of all) for (const [j, e, f, g, h] of all) if (i < j) { const over = (p, q, r, s) => Math.min(Math.max(p, q), Math.max(r, s)) - Math.max(Math.min(p, q), Math.min(r, s)); if (a === c && e === g && Math.abs(a - e) < 0.15) assert.ok(over(b, d, f, h) <= 0, `${i} ${j}`); if (b === d && f === h && Math.abs(b - f) < 0.15) assert.ok(over(a, c, e, g) <= 0, `${i} ${j}`); }
});
test('the example picks up two coins and ends with a score of 30', () => {
  const s = story(), end = s.at(-1); assert.equal(end.score, 30); assert.deepEqual(end.regs, { R1: 30, R2: 5, R3: 0, R4: 1 }); assert.equal(end.line, PROGRAM.length - 1);
  for (const q of s) for (const [id] of q.links) assert.ok(q.parts.includes(LINKS[id].from) && q.parts.includes(LINKS[id].to), `${q.text} ${id}`);
});
test('every wire is used, and every kind of order has its own way', () => {
  const seen = new Set([...story().flatMap(s => s.links.map(([id]) => id)), ...KINDS.flatMap(k => k.links)]); for (const id in LINKS) assert.ok(seen.has(id), id);
  assert.equal(new Set(KINDS.map(k => [...k.links].sort().join())).size, KINDS.length); for (const k of KINDS) for (const id of ['line', 'order']) assert.ok(k.links.includes(id), k.id);
});
test('the stories of the single parts use every wire, and only name levels that exist', async () => {
  const { BOARDMAP, GPUCHIP, PHONECHIP } = await import('../js/boards.js'), { RAMCHIP, SSDCHIP } = await import('../js/chips.js'), { LEVELS } = await import('../js/logic.js'), { PUZZLES } = await import('../js/puzzles.js'), ids = [...LEVELS, ...PUZZLES].map(l => l.id).concat('tour');
  for (const M of [RAMCHIP, SSDCHIP, BOARDMAP, GPUCHIP, PHONECHIP]) {
    const seen = new Set(); for (const s of M.STORIES) for (const q of s.steps) { assert.ok(ids.includes(q.made), q.made); q.links.forEach(([id]) => { assert.ok(M.LINKS[id], id); seen.add(id); }); }
    assert.deepEqual(Object.keys(M.LINKS).filter(id => !seen.has(id)), []); assert.deepEqual(M.parts.map(p => p.id).sort(), Object.keys(M.PLACE).sort()); for (const p of M.parts) assert.ok(!p.level || ids.includes(p.level), p.level);
  }
});
test('the stories of the whole computer use every wire, and only name levels that exist', async () => {
  const { LEVELS } = await import('../js/logic.js'), { CODING, STARTING } = await import('../js/journey.js'), ids = [...LEVELS.map(l => l.id), 'power', 'tour', 'trace', 'compile', 'starter', 'fetchall', 'driver'], seen = new Set();
  for (const s of [...PC.STORIES, ...STARTING, ...CODING]) for (const q of s.steps) { assert.ok(!q.made || ids.includes(q.made), q.made); q.links.forEach(([id]) => { assert.ok(PC.LINKS[id], id); seen.add(id); }); }
  assert.deepEqual(Object.keys(PC.LINKS).filter(id => !seen.has(id)), []);
});
