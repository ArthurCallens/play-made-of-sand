// The game that runs on the player's own computer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { H, W, fresh, move, pause, turn } from '../js/snake.js';

test('the snake moves, eats and grows', () => { const s = fresh(() => 0); s.food = [6, 4]; assert.equal(move(s, () => 0), 'eat'); assert.equal(s.body.length, 4); assert.equal(s.score, 1); assert.deepEqual(s.food, [0, 0]); assert.equal(move(s), 'move'); assert.equal(s.body.length, 4); });
test('it stops at a wall and at its own tail, but may follow the end of its tail', () => {
  const s = fresh(); s.food = [0, 0]; let n = 0; while (move(s) !== 'over') n++; assert.equal(n, W - 6);
  const t = fresh(); t.food = [0, 0]; t.body = [[5, 5], [5, 4], [4, 4], [4, 5]]; t.way = 'down'; turn(t, 'left'); assert.equal(move(t), 'move'); const u = fresh(); u.food = [0, 0]; u.body = [[5, 5], [5, 4], [4, 4], [4, 5], [4, 6]]; u.way = 'down'; turn(u, 'left'); assert.equal(move(u), 'over');
});
test('it cannot turn straight back, and remembers two quick turns', () => { const s = fresh(); turn(s, 'left'); assert.deepEqual(s.turns, []); turn(s, 'up'); turn(s, 'left'); turn(s, 'down'); assert.deepEqual(s.turns, ['up', 'left']); });
test('a full screen ends the game, and the speed has a limit', () => { const s = fresh(); s.body = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x || y) s.body.push([x, y]); s.way = 'left'; s.food = [0, 0]; assert.equal(move(s), 'eat'); assert.ok(s.over && !s.food); assert.equal(pause({ score: 999 }), 0.1); });
