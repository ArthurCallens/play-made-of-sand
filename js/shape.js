// The silicon inside a modern transistor, seen from the front as a grid of small pieces. Pure functions: no DOM, no three.js.
// grid: one string per row, the top row first. '.' is gate metal, 'n' and 'p' are silicon.
export const SHAPES = {
  // The silicon stands on the ground, and it can only be cut from above.
  fin: { w: 9, h: 5, stands: true, need: { n: 20 }, start: Array(5).fill('nnnnnnnnn') },
  sheet: { w: 4, h: 7, need: { n: 12 }, start: Array(7).fill('.n..') },
  cfet: { w: 4, h: 10, need: { n: 8, p: 8 }, apart: 2, start: Array(10).fill('....') },
};
// One good answer for every shape.
export const SAMPLE = {
  fin: Array(5).fill('.n.n.n.n.'), sheet: ['....', 'nnnn', '....', 'nnnn', '....', 'nnnn', '....'],
  cfet: ['nnnn', '....', 'nnnn', '....', '....', 'pppp', '....', 'pppp', '....', '....'],
};
export const SIDES = 2; // so many sides of a piece have to touch the gate
const at = (g, x, y) => (y < 0 ? '.' : y >= g.length || x < 0 || x >= g[0].length ? '#' : g[y][x]); // above is metal, and next to it and below it is glass
export const touch = (g, x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => at(g, x + a, y + b) === '.').length;
// A piece leaks when the gate does not hold it, or when blue and pink are too close.
export function judge(id, g) {
  const s = SHAPES[id], cells = [], count = { n: 0, p: 0 }; let leaks = 0, close = 0;
  g.forEach((row, y) => [...row].forEach((k, x) => {
    if (k === '.') return; const held = touch(g, x, y) >= SIDES; let near = false;
    if (s.apart) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (g[j][i] !== '.' && g[j][i] !== k && Math.abs(i - x) <= s.apart && Math.abs(j - y) <= s.apart) near = true;
    cells.push({ x, y, k, ok: held && !near }); if (!held) leaks++; else if (near) close++; else count[k]++;
  }));
  return { cells, count, leaks, close, ok: !leaks && !close && Object.entries(s.need).every(([k, n]) => count[k] >= n) };
}
const put = (g, x, y, k) => g.map((r, j) => (j === y ? r.slice(0, x) + k + r.slice(x + 1) : r));
// One tap. In a level where the silicon stands on the ground, a cut takes away everything above it too.
export function change(id, g, x, y, k) {
  if (!SHAPES[id].stands) return put(g, x, y, k);
  for (let j = 0; j < g.length; j++) if (k === '.' ? j <= y : j >= y) g = put(g, x, j, k); return g;
}
