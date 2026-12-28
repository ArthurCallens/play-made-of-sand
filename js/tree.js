// Wires that bring the tick to every memory block. Pure functions: no DOM, no three.js.
// 'S' is where the tick starts, 'M' a memory block, 'G' a gate that needs no tick, '#' a wire, '.' is empty.
export const SIDE = 9;
export const MAPS = [
  ['.........', '...GGG...', '.M.....M.', '.........', '....S....', '.........', '.M.....M.', '...GGG...', '.........'],
  ['.........', '....M..G.', '..G......', '........M', 'S........', '.........', '..G......', '....M..G.', '.........'],
  ['.........', 'M..GGG..M', '....G....', '.........', '.........', '.........', '.M.....M.', '.........', '....S....'],
];
const near = (x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < SIDE && b < SIDE);
// When the tick arrives: one step for every piece of wire. times: per tile. blocks: per memory block, null when it never comes.
export function arrive(g) {
  const times = new Map(), y = g.findIndex(r => r.includes('S')), todo = [[g[y].indexOf('S'), y]], blocks = []; times.set(todo[0][1] * SIDE + todo[0][0], 0);
  for (const [a, b] of todo) for (const [c, d] of near(a, b)) if (g[d][c] === '#' && !times.has(d * SIDE + c)) { times.set(d * SIDE + c, times.get(b * SIDE + a) + 1); todo.push([c, d]); }
  g.forEach((r, j) => [...r].forEach((k, i) => { if (k !== 'M') return; const t = near(i, j).map(([a, b]) => times.get(b * SIDE + a)).filter(v => v !== undefined); blocks.push({ x: i, y: j, at: t.length ? Math.min(...t) + 1 : null }); }));
  const all = blocks.map(b => b.at); return { times, blocks, heard: all.filter(v => v !== null).length, ok: all.every(v => v !== null && v === all[0]) };
}
export const put = (g, x, y, k) => ('.#'.includes(g[y][x]) ? g.map((r, j) => (j === y ? r.slice(0, x) + k + r.slice(x + 1) : r)) : g);
export const lay = (g, ...lines) => { for (const [x, y, X, Y] of lines) for (let i = 0, n = Math.max(Math.abs(X - x), Math.abs(Y - y)); i <= n; i++) g = put(g, x + Math.sign(X - x) * i, y + Math.sign(Y - y) * i, '#'); return g; };
export const ANSWERS = [[[1, 4, 7, 4], [1, 3, 1, 5], [7, 3, 7, 5]], [[1, 4, 8, 4], [5, 1, 5, 7]], [[4, 4, 4, 7], [0, 4, 8, 4], [0, 4, 0, 6], [8, 4, 8, 6], [1, 1, 1, 3], [7, 1, 7, 3]]];
