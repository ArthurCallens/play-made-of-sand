// The order in which levels and courses open.
import test from 'node:test';
import assert from 'node:assert/strict';
import { first, full, isOpen, missing } from '../js/locks.js';
import { BENCHES, benchOpen, shopLevel } from '../js/workshop.js';

const course = (id, chapters, extra) => { const c = { id, extra }; c.chapters = chapters.map(ids => { const h = { course: c }; h.levels = ids.map(i => ({ id: i, course: c, chapter: h })); return h; }); return c; };
const C = [course('cpu', [[], ['a', 'b'], ['c']]), course('gpu', [['d', 'e']]), course('ram', [['f']]), course('all', [['g', 'h']]), course('extra', [['x1', 'x2'], ['y1'], ['z1'], ['w1']], true)];
const list = C.flatMap(c => c.chapters.flatMap(h => h.levels)), save = (ids, atoms = true) => ({ atoms, done: Object.fromEntries(ids.split('').map(i => [i, true])) }), open = s => list.filter(z => isOpen(C, z, s) && !s.done[z.id]).map(z => z.id).join(' '), at = id => list.find(z => z.id === id);

test('levels open one after another, and the first course opens the others', () => {
  assert.equal(open(save('', false)), ''); assert.equal(open(save('')), 'a'); assert.equal(open(save('a')), 'b'); assert.equal(open(save('ab')), 'c');
  assert.equal(open(save('abc')), 'd f x1 x2'); assert.equal(open(save('abcde')), 'f x1 x2 y1'); assert.equal(open(save('abcdef')), 'g x1 x2 y1 z1'); assert.equal(open(save('abcdefgh')), 'x1 x2 y1 z1 w1');
});
test('playing whatever is open always reaches the end', () => { const s = save(''); let n = 0; for (let z; (z = list.find(q => !s.done[q.id] && isOpen(C, q, s))); n++) s.done[z.id] = true; assert.equal(n, list.length); });
test('an older save keeps what was solved, and goes on at the first gap', () => {
  const s = save('ace'); assert.ok(isOpen(C, at('c'), s) && isOpen(C, at('e'), s)); assert.equal(open(s), 'b d'); assert.ok(!full(C, C[0], s)); assert.deepEqual(missing(C, C[1], s), []);
});
test('a practice level opens with the level behind it, and may be skipped', () => {
  const W = [course('cpu', [['a', 'p', 'b'], ['q', 'c']]), course('all', [['g']])], l = W.flatMap(c => c.chapters.flatMap(h => h.levels)), w = i => l.find(z => z.id === i); w('p').warm = w('q').warm = true;
  assert.ok(!isOpen(W, w('p'), save(''))); assert.ok(isOpen(W, w('p'), save('a')) && isOpen(W, w('b'), save('a')) && !isOpen(W, w('q'), save('a'))); assert.ok(full(W, W[0], save('abc')) && isOpen(W, w('g'), save('abc')) && isOpen(W, w('p'), save('abc'))); assert.equal(first(W, w('q'), save('a')).level.id, 'b');
});
test('a closed level says what comes first', () => {
  assert.deepEqual(first(C, at('b'), save('', false)), { atoms: true }); assert.equal(first(C, at('c'), save('a')).level.id, 'b'); assert.equal(first(C, at('d'), save('a')).course.id, 'cpu'); assert.equal(first(C, at('g'), save('abc')).course.id, 'gpu'); assert.equal(first(C, at('y1'), save('abc')).course.id, 'gpu');
});
test('the workshop only has blocks that the player made', () => {
  assert.ok(!benchOpen('bits', {}) && benchOpen('bits', { nand: 1 })); assert.deepEqual(shopLevel('bits', 1, { nand: 1, inv: 1 }).use, ['nand', 'inv', 'one']); for (const b of BENCHES) if (b.lv) assert.ok(shopLevel(b.id, 1, { [b.after]: 1, nand: 1 }).use.length);
});
