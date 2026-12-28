// The pipeline and the shapes of modern transistors.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUNDS, allowed, schedule, solved } from '../js/flow.js';
import { SAMPLE, SHAPES as FORMS, judge as judged } from '../js/shape.js';
import { SHAPES, change, judge } from '../js/shape.js';
import { depth, levelById, test as run } from '../js/logic.js';
import { LOGIC } from './logic.solutions.js';

const orders = l => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r])));
test('every program can reach its goal, and not go below it', () => {
  for (const r of ROUNDS) { assert.ok(schedule(r.lines, r.wait).ticks > r.goal); assert.equal(Math.min(...orders(r.lines).filter(l => allowed(l, r.lines)).map(l => schedule(l, r.wait).ticks)), r.goal); }
});
test('only one order is in each step of the pipeline', () => {
  for (const r of ROUNDS) for (const l of orders(r.lines)) schedule(l, r.wait).rows.forEach((x, i, all) => { assert.ok(x.F < x.D && x.D < x.E && x.E < x.W); const p = all[i - 1]; if (p) { assert.ok(x.F >= p.D && x.D >= p.E && x.E >= p.W && x.W > p.W); } });
});
test('adding in one long step is too slow for the clock', () => {
  const quick = LOGIC.pipe, slow = { chips: [...quick.chips], wires: { ...quick.wires } }; slow.chips[1] = null; slow.chips[4] = 'box'; slow.wires = { '0.0': 'A', '0.1': 'B', '2.0': '0:0', '2.1': 'C', '5.0': '2:0', '4.0': '5:0', OUT: '4:0' };
  assert.equal(depth(quick, 'plus'), 1); assert.equal(depth(slow, 'plus'), 2); assert.ok(run(levelById.pipe, quick).ok); const r = run(levelById.pipe, slow); assert.ok(r.cases.every(c => c.ok)); assert.ok(r.slow && !r.ok);
});
test('the shapes from the hints work, and the shapes at the start do not', () => {
  const good = { fin: Array(5).fill('.n.n.n.n.'), sheet: ['....', 'nnnn', '....', 'nnnn', '....', 'nnnn', '....'], cfet: ['nnnn', '....', 'nnnn', '....', '....', 'pppp', '....', 'pppp', '....', '....'] };
  for (const id in SHAPES) { assert.ok(judge(id, good[id]).ok, id); assert.ok(!judge(id, SHAPES[id].start).ok, id); }
  let g = SHAPES.fin.start; for (const x of [0, 2, 4, 6, 8]) g = change('fin', g, x, 4, '.'); assert.deepEqual(g, good.fin);
});

test('the solutions that a player can take are right', () => {
  for (const id of Object.keys(FORMS)) assert.ok(judged(id, SAMPLE[id]).ok, id);
  for (const r of ROUNDS) { const l = solved(r); assert.ok(allowed(l, r.lines)); assert.equal(schedule(l, r.wait).ticks, r.goal); }
});
