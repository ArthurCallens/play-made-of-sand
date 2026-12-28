import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, SPARE, HALF, byId } from '../js/puzzles.js';
import { blank, check, padAt, isHole, run, used, R0, DROP } from '../js/floor.js';
import { SOLUTIONS } from './solutions.js';

const near = (a, b, e = 0.03) => assert.ok(Math.abs(a - b) <= Math.abs(b) * e + 1e-6, `${a} is not ${b}`);
// A little test floor: a row of tiles between + and a lamp.
const row = (tiles, o = {}) => { const n = tiles.length; const z = { volt: 5, need: 1, stock: {}, lamps: [{ id: 'L', a: 'L', b: o.flips ? 'Y' : '-' }], cases: [], map: [(o.flips ? 'X' : '+') + '.'.repeat(n) + 'L', (o.a ? 'A' : '.') + '.'.repeat(n + 1)], ...o }; return [z, { floor: '.' + tiles + '.' + '.'.repeat(n + 2), gate: '.' + (o.gate || '.'.repeat(n)) + '.' + (o.a ? '.' + 'g'.repeat(n) + '.' : '.'.repeat(n + 2)) }]; };
const current = (tiles, o, now) => { const [z, d] = row(tiles, o); return run(z, d, now); };

test('a wire is counted in squares: I = V / (R + lamp)', () => { for (const n of [1, 3, 5]) near(current('n'.repeat(n)).light.L, 5 / (1 + n * R0), 0.05); });
test('pink resists twice as much as blue', () => near(current('ppppp').light.L, 5 / (1 + 10 * R0), 0.05));
test('a junction conducts one way and costs 0.7 V', () => {
  near(current('pn', { flips: 1 }, { flip: 0 }).light.L, (5 - DROP) / (1 + 3 * R0), 0.05); assert.ok(Math.abs(current('pn', { flips: 1 }, { flip: 1 }).light.L) < 0.001);
});
test('a gate switches blue on and pink off, and costs nothing while it is on', () => {
  const o = { a: 1, gate: '.g.' }, I = (t, A) => current(t, o, { A }).light.L;
  assert.ok(I('nnn', 0) < 0.001 && I('ppp', 1) < 0.001); near(I('nnn', 1), current('nnn').light.L); near(I('ppp', 0), current('ppp').light.L);
});
test('current is never lost: what enters the floor leaves it again', () => {
  for (const z of PUZZLES) for (const c of z.cases) { const s = run(z, SOLUTIONS[z.id], c.now); near(Object.values(s.pads).reduce((a, b) => a + b, 0) + 10, 10, 0.001); }
});

for (const z of PUZZLES) test(`${z.name}: has a drawing that works, and the best known count is real`, () => {
  const d = SOLUTIONS[z.id], r = check(z, d); assert.ok(r.ok, JSON.stringify(r.cases.map(c => c.light))); assert.equal(used(d).all, z.best); assert.equal(d.floor.length, z.map.join('').length); assert.equal(d.gate.length, d.floor.length);
  [...d.floor].forEach((ch, i) => { if (ch !== '.' || d.gate[i] === 'g') assert.ok(!padAt(z, i) && !isHole(z, i)); });
  assert.ok(!check(z, blank(z)).ok); for (const k of ['story', 'ask', 'f', 'why', 'learn']) assert.ok(z.words[k], k); assert.equal(z.words.hints.length, 2);
});
const E = '.......', D = (f, g = f.map(() => E)) => ({ floor: f.join(''), gate: g.join('') });
test('the first drawing a beginner would think of works', () => {
  const ok = (id, d) => { const r = check(byId[id], d); assert.ok(r.ok, id + JSON.stringify([r.over, r.cases.map(c => c.light)])); };
  ok('wide', D([E, '.nnnnn.', '.nnnnn.', E, E])); ok('wide', D([E, E, '.nnnnn.', '.nnnnn.', E]));
  ok('diode', D([E, E, '.pp.nn.', '..pnn..', E]));
  ok('twins', D([E, 'nnnnnnn', E, 'ppppppp', E], [E, '...g...', '...g...', '...g...', E]));
  ok('nand', SPARE); ok('half1', HALF);
});
test('the lessons are needed: the obvious shortcuts fail', () => {
  const no = (id, d) => assert.ok(!check(byId[id], d).ok, id); const swap = (id, f) => no(id, f(SOLUTIONS[id])), floor = g => d => ({ ...d, floor: g(d.floor) });
  no('wide', D([E, E, '.nnnnn.', E, E])); swap('butnot', floor(f => f.replace('m', 'n'))); swap('not', d => ({ ...d, gate: d.gate.replace(/g/g, '.') })); no('nand', HALF); swap('diode', floor(f => f.replace(/p/g, 'n')));
  // A is allowed to join plus and minus only through a lamp.
  no('level', D(['.m.....', '.m.....', '.mmmmm.', '.m.....', '.m.....']));
});
