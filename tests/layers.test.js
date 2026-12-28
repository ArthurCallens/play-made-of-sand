// Making a chip in layers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, coat, empty, etch, made, polish } from '../js/fab.js';

test('glass, etch, copper and polish make every plan', () => {
  for (const p of PLANS) { let c = empty(); for (const r of p.rows) { c = coat(c, 'G'); c = etch(c, [...r].map(k => k === 'C')); c = coat(c, 'C'); c = polish(c); } assert.ok(made(c, p)); assert.equal(p.rows.length * 4, p.steps); }
});
