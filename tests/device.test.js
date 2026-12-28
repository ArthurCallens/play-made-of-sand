// The programs that talk to the SSD.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DRIVER, EIGHT, FETCHALL, LINES, STARTER, drive } from '../js/device.js';

// Reads the lines out of the last hint, so the hint itself is tested.
const parse = task => { const P = Array(LINES).fill([0, 0]); for (const [, i, t] of task.words.hints[1].matchAll(/Line (\d+): ([^.]+)\./g)) { const n = +t.match(/line (\d+)/)?.[1], place = task.places.indexOf(t.split(/[ ,]/)[1]); P[i] = /^ADD/.test(t) ? [0, +t.slice(4)] : /^SUB/.test(t) ? [1, +t.slice(4)] : /^JUMP/.test(t) ? [2, 12] : /^IF/.test(t) ? [3, n] : [/^LOAD/.test(t) ? 4 : 5, place]; } return P; };
const all = (task, P) => task.tries.map((_, k) => drive(task, P, k).fail);
for (const task of [STARTER, FETCHALL, DRIVER, EIGHT]) test(`${task.name}: the program from the hint works`, () => { assert.deepEqual(all(task, parse(task)), ['', '']); assert.ok(all(task, Array(LINES).fill([0, 0]))[0]); });
test('a program that does not wait, or does things in the wrong order, is not accepted', () => {
  const without = (task, i) => { const P = parse(task); P[i] = [0, 0]; return all(task, P); };
  assert.match(without(STARTER, 3).join(), /not there yet/); assert.match(without(FETCHALL, 5).join(), /still busy/); assert.match(without(DRIVER, 1).join(), /still busy/); assert.match(without(DRIVER, 8).join(), /still writing/); assert.match(without(DRIVER, 3).join(), /wrote 0/); assert.match(without(DRIVER, 4).join(), /in place/);
  const early = parse(DRIVER); [early[2], early[3], early[4], early[5], early[6]] = [[0, 6], [5, 0], [4, 3], [5, 2], [0, 0]]; assert.match(all(DRIVER, early).join(), /wrote 0/);
  const loop = parse(STARTER); loop[4] = [2, 4]; assert.match(all(STARTER, loop).join(), /never came to an end/);
});
