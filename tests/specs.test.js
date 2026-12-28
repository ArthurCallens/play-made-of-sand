// Credits, and the numbers of the player's own processor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { balance, buy, earned, PRICE, spent, START } from '../js/credits.js';
import { change, ideal, roads, specs, UPGRADES, wins } from '../js/specs.js';
import { LOGIC } from '../js/designs.js';
import { SOLUTIONS } from '../js/solutions.js';
import { CHALLENGES, ODD, PLUS, SHARE } from '../js/challenges.js';
import { follow, levelById, test as run } from '../js/logic.js';

test('credits: a level pays once, and a solution that you buy pays nothing', () => {
  const L = (id, state, extra) => ({ id, state, extra }), s = {};
  assert.equal(balance([], 0, s), START); assert.equal(earned([L('a', 1), L('b', 2), L('c', 1, true), L('d', 0)], 1, s), START + 10 + 15 + 30 + 50);
  buy(s, 'a', 1); buy(s, 'a', 1); assert.equal(spent(s), PRICE[1]); assert.equal(spent({ help: { a: { 1: 1, 3: 1, was: 0 }, b: { 2: PRICE[2] } } }), 5 + 30 + PRICE[2], 'what was bought before keeps its old price');
  buy(s, 'b', 3, 0); assert.equal(earned([L('b', 2)], 0, s), START); buy(s, 'c', 3, 1); assert.equal(earned([L('c', 2)], 0, s), START + 10);
});
test('a better part makes the processor smaller and faster, and a worse one does the opposite', () => {
  const good = { ...LOGIC, nand: SOLUTIONS.nand }, now = specs(good); assert.ok(now.long > 20 && now.long < 200, String(now.long)); assert.ok(now.speed > 0.2 && now.speed < 6, String(now.speed));
  // An AND with four gates instead of two.
  const and = structuredClone(LOGIC.and); and.chips[1] = 'inv'; and.chips[2] = 'inv'; and.wires['1.0'] = and.wires.L; and.wires['2.0'] = '1:0'; and.wires.L = '2:0';
  const poor = specs({ ...good, and }); assert.ok(poor.size > now.size); assert.ok(poor.speed <= now.speed); assert.match(change(poor, now), /smaller/);
  assert.equal(wins(good).length, 0); assert.equal(wins({ ...good, and })[0].id, 'and'); assert.deepEqual(ideal({ ...good, and }).size, now.size);
  const nand = { ...SOLUTIONS.nand, floor: SOLUTIONS.nand.floor.replace('.', 'n') }; assert.ok(specs({ ...good, nand }).speed < now.speed); assert.equal(wins({ ...good, nand })[0].id, 'nand');
  for (const u of UPGRADES) { const s = specs({ ...LOGIC, [u.id]: undefined }); assert.ok(s.speed < now.speed || s.size > now.size || s.power > now.power || !LOGIC[u.id], u.id); }
  assert.ok(specs({}).size > 0); assert.equal(specs({}).built, false);
});
const parse = t => { const P = []; for (const [, i, x] of t.matchAll(/Line (\d+): ([^.]+)\./g)) P[i] = [['ADD', 'SUB', 'JUMP', 'IF', 'LOAD', 'STORE'].findIndex(o => x.startsWith(o)), +x.match(/(\d+)$/)[1]]; return P; };
for (const p of [SHARE, PLUS, ODD]) test(`${p.name}: the program from the hint works`, () => {
  const P = parse(p.words.hints[1]); assert.ok(P.length <= p.lines); for (const [start, want] of p.tries) { const o = follow(P, 150, [start].flat()), end = o.find(x => x.o === 2 && x.n === x.at); assert.equal(end?.a, want); }
});
test('a challenge does not accept one block too many', () => { for (const l of CHALLENGES) { const d = structuredClone(LOGIC[l.id]); d.chips[d.chips.indexOf('')] = 'inv'; const r = run(l, d); assert.equal(r.ok, false, l.id); assert.equal(r.over, 1); } });
test('the longest road goes all the way around a loop', () => {
  // A BOX that feeds an ADD, which feeds the BOX: out of the BOX (2), through the four FULL blocks, and into the BOX (4).
  const loop = { chips: ['plus', 'box', '', '', '', '', '', '', '', '', '', ''], wires: { '0.0': 'A', '0.1': '1:0', '1.0': '0:0', X: '1:0' } }, lv = { in: ['A'], out: ['X'] }, add = Math.max(...roads(LOGIC.full, levelById.full).through);
  const r = roads(loop, lv); assert.equal(r.tick, 2 + 4 * add + 4); assert.equal(r.out, 2); assert.equal(r.into[0], 4 * add + 4); assert.equal(r.through[0], -Infinity);
  // For every design, the road is finite and nobody loses the loop because of the order of the blocks.
  for (const id of ['cpu', 'big', 'run']) { const d = LOGIC[id], a = roads(d, levelById[id]).tick, turn = c => 11 - c, m = s => s.replace(/^\d+(?=[:.])/, c => turn(+c)), e = { chips: d.chips.map((_, c) => d.chips[turn(c)]), wires: Object.fromEntries(Object.entries(d.wires).map(([t, s]) => [m(t), m(s)])) }; assert.ok(Number.isFinite(a)); assert.equal(roads(e, levelById[id]).tick, a, id); }
});
