import test from 'node:test';
import assert from 'node:assert/strict';
import { BEST, NEED, crystal, isFlaw, cellId, COLS, ROWS } from '../js/crystal.js';

test('atoms that touch stop working', () => { assert.equal(crystal('n', [8, 9]).active, 0); assert.equal(crystal('n', [8, 10]).active, 2); });
test('there is room for more atoms than you need, but the tidy grid misses the best', () => {
  for (const k of ['n', 'p']) assert.ok(BEST[k] >= NEED[k]);
  const tidy = []; for (let r = 0; r < ROWS; r += 2) for (let c = 0; c < COLS; c += 2) if (!isFlaw('n', cellId(c, r))) tidy.push(cellId(c, r));
  assert.ok(crystal('n', tidy).active < BEST.n);
});
