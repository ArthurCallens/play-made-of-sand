// The wires that carry the tick.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANSWERS, MAPS, arrive, lay } from '../js/tree.js';

test('every answer lets all blocks hear the tick at the same moment', () => { assert.deepEqual(MAPS.map((m, i) => { const t = arrive(lay(m, ...ANSWERS[i])); assert.ok(t.ok, `map ${i + 1}: ${t.blocks.map(b => b.at)}`); return t.blocks[0].at; }), [5, 9, 11]); });
test('without wires nobody hears it, and the shortest wires are not good enough', () => {
  for (const m of MAPS) assert.equal(arrive(m).heard, 0);
  assert.equal(arrive(lay(MAPS[1], [1, 4, 8, 4], [4, 2, 4, 6])).ok, false); assert.equal(arrive(lay(MAPS[2], [4, 4, 4, 7], [0, 4, 8, 4], [1, 1, 1, 5], [7, 1, 7, 5])).ok, false);
});
