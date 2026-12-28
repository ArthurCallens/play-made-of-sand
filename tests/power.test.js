// The power grid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { START, paint, powered } from '../js/grid.js';

const combs = ['++++++.', '+GGGGG-', '+------', '+GGGGG-', '++++++-', '.GGGGG-', '-------'];
test('two combs bring power to every gate, and a cut wire does not', () => {
  assert.equal(powered(START).good, 0); assert.ok(powered(combs).ok); assert.ok(!powered(paint(combs, 0, 2, '.')).ok);
  assert.deepEqual(paint(combs, 0, 0, '-'), combs); assert.deepEqual(paint(combs, 2, 1, '+'), combs);
});
