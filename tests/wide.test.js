// Four small blocks that work as one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAIN, COUNTS, add, bitsOf, chained, numberOf, smallest, ticked } from '../js/wide.js';

test('four FULL blocks in a chain add every pair of numbers', () => { for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) assert.equal(add(CHAIN, a, b).total, (a + b) % 16); });
test('without the carries the answer is wrong, and the last carry needs four steps', () => { assert.equal(add([null, null, null, null], 7, 5).total, 2); assert.ok(!chained([null, null, 1, 2])); assert.deepEqual([1, 2, 3, 4].map(s => add(CHAIN, 15, 1, s).total), [14, 12, 8, 0]); });
test('one deaf block spoils the number', () => { assert.equal(numberOf(ticked(bitsOf(5), bitsOf(12), 3)), 4); assert.equal(numberOf(ticked(bitsOf(5), bitsOf(12))), 12); });
test('8, 16 and 64 bits are the smallest sizes that fit', () => assert.deepEqual(COUNTS.map(c => smallest(c.need)), [8, 16, 64]));
