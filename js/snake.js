// Snake, the game that runs on the player's own computer. Pure functions: no DOM, no three.js.
export const W = 17, H = 9, WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const at = (s, x, y) => s.body.some(b => b[0] === x && b[1] === y);
// A free place for the next lamp. rand gives a number from 0 up to 1.
function drop(s, rand) { const free = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!at(s, x, y)) free.push([x, y]); return free.length ? free[Math.floor(rand() * free.length)] : null; }
export function fresh(rand = Math.random) { const s = { body: [[5, 4], [4, 4], [3, 4]], way: 'right', turns: [], score: 0, over: false }; s.food = drop(s, rand); return s; }
// Remembers at most two turns, so quick fingers are not forgotten. Turning straight back is not possible.
export function turn(s, way) { const last = s.turns.at(-1) || s.way, [a, b] = WAYS[last], [c, d] = WAYS[way]; if (s.turns.length < 2 && a * c + b * d === 0) s.turns.push(way); }
// One move. Tells what happened: 'move', 'eat' or 'over'.
export function move(s, rand = Math.random) {
  if (s.over) return 'over'; s.way = s.turns.shift() || s.way; const [dx, dy] = WAYS[s.way], x = s.body[0][0] + dx, y = s.body[0][1] + dy, eats = s.food && s.food[0] === x && s.food[1] === y;
  const tail = s.body[s.body.length - 1], bites = at(s, x, y) && !(!eats && tail[0] === x && tail[1] === y); if (x < 0 || y < 0 || x >= W || y >= H || bites) { s.over = true; return 'over'; }
  s.body.unshift([x, y]); if (!eats) { s.body.pop(); return 'move'; } s.score++; s.food = drop(s, rand); if (!s.food) s.over = true; return 'eat';
}
// Seconds between two moves. It becomes faster, but never too fast for a thumb.
export const pause = s => Math.max(0.1, 0.23 - s.score * 0.005);
