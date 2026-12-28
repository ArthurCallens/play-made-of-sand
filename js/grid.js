// Plus and minus wires between rows of gates, seen from above. Pure functions: no DOM, no three.js.
// 'G' is a gate, '+' and '-' are metal wires, '.' is empty. The two corners are where the battery comes in.
export const SIZE = 7, PLUS = [0, 0], MINUS = [6, 6];
export const START = ['+......', '.GGGGG.', '.......', '.GGGGG.', '.......', '.GGGGG.', '......-'];
const near = (x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < SIZE && b < SIZE);
// The wires that really lead to the battery.
export function reach(g, [x, y]) { const ink = g[y][x], seen = new Set([y * SIZE + x]), todo = [[x, y]]; while (todo.length) for (const [a, b] of near(...todo.pop())) if (g[b][a] === ink && !seen.has(b * SIZE + a)) { seen.add(b * SIZE + a); todo.push([a, b]); } return seen; }
export function powered(g) {
  const plus = reach(g, PLUS), minus = reach(g, MINUS), gates = [], touches = (set, x, y) => near(x, y).some(([a, b]) => set.has(b * SIZE + a));
  g.forEach((r, y) => [...r].forEach((k, x) => { if (k === 'G') gates.push({ x, y, plus: touches(plus, x, y), minus: touches(minus, x, y) }); }));
  return { plus, minus, gates, good: gates.filter(q => q.plus && q.minus).length, ok: gates.every(q => q.plus && q.minus) };
}
export const fixed = (x, y) => START[y][x] !== '.';
export const paint = (g, x, y, k) => (fixed(x, y) ? g : g.map((r, j) => (j === y ? r.slice(0, x) + k + r.slice(x + 1) : r)));
