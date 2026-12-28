// Building a chip layer by layer. Pure functions: no DOM, no three.js.
export const WIDE = 7, HIGH = 5;
// Every column is a string from the bottom to the top: G is glass, C is copper. Two pictures to make, each with its rows from the bottom up.
export const PLANS = [{ rows: ['GCGGCCG'], steps: 4 }, { rows: ['CCGCGCC', 'GCGGGCG', 'GCCCCCG'], steps: 12 }];
export const empty = () => Array(WIDE).fill('');
export const columns = rows => empty().map((_, x) => rows.map(r => r[x]).join(''));
export const coat = (c, k) => (c.some(s => s.length >= HIGH) ? c : c.map(s => s + k));
export const etch = (c, open) => c.map((s, x) => (open[x] ? s.slice(0, -1) : s));
export const polish = c => { const h = Math.min(...c.map(s => s.length)); return c.map(s => s.slice(0, h)); };
export const made = (c, plan) => c.join() === columns(plan.rows).join();
