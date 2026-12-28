// Orders that go through a pipeline of four steps, one behind the other. Pure functions: no DOM, no three.js.
export const STAGES = ['Fetch', 'Decode', 'Execute', 'Write'];
// An order is [name, register that changes, register or place in the memory].
export const show = ([o, d, n]) => (o === 'LOAD' ? `LOAD R${d} ${n}` : `${o} R${d} R${n}`);
// Two programs. wait: how many ticks longer the memory takes than the ALU. goal: the fewest ticks.
export const ROUNDS = [
  { wait: 1, goal: 8, lines: [['LOAD', 0, 5], ['ADD', 1, 0], ['LOAD', 2, 6], ['ADD', 3, 2], ['ADD', 1, 3]] },
  { wait: 2, goal: 9, lines: [['LOAD', 0, 4], ['ADD', 1, 0], ['LOAD', 2, 5], ['ADD', 1, 2], ['LOAD', 3, 6], ['ADD', 1, 3]] },
];
// When every order enters each step. An order waits in Decode until the numbers it needs are there.
export function schedule(lines, wait) {
  const ready = [0, 0, 0, 0], out = [];
  lines.forEach(([o, d, n], i) => {
    const p = out[i - 1], F = p ? p.D : 0, D = p ? p.E : 1, soon = D + 1, E = Math.max(soon, o === 'LOAD' ? 0 : Math.max(ready[n], ready[d]));
    out.push({ F, D, E, W: E + 1, waits: E - soon, for: E > soon ? (ready[n] >= ready[d] ? n : d) : -1 }); ready[d] = E + 1 + (o === 'LOAD' ? wait : 0);
  });
  return { rows: out, ticks: out.at(-1).W + 1, waits: out.reduce((s, r) => s + r.waits, 0) };
}
// What is in the registers in the end. Another order of the lines is only allowed when this stays the same.
export function outcome(lines) { const r = [1, 20, 300, 4000]; for (const [o, d, n] of lines) r[d] = o === 'LOAD' ? 7 ** n : r[d] + r[n]; return r.join(); }
// An order of the lines in which nobody waits longer than needed.
export function solved({ lines, wait, goal }) {
  const go = (left, now) => { if (!left.length) return allowed(now, lines) && schedule(now, wait).ticks <= goal ? now : null; for (const l of left) { const r = go(left.filter(x => x !== l), [...now, l]); if (r) return r; } return null; };
  return go(lines, []);
}
export const allowed = (lines, first) => outcome(lines) === outcome(first);
