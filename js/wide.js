// Four small blocks that work together on one number. Pure functions: no DOM, no three.js.
// Bit 0 is worth 1, bit 1 is worth 2, and so on.
export const bitsOf = (n, w = 4) => Array.from({ length: w }, (_, i) => n >> i & 1);
export const numberOf = l => l.reduce((s, b, i) => s + b * 2 ** i, 0);
// from[i]: the block whose carry goes into block i, or null. steps: how far the carries have come.
export function add(from, a, b, steps = 12) {
  const A = bitsOf(a), B = bitsOf(b); let carry = [0, 0, 0, 0], sum = [0, 0, 0, 0];
  for (let s = 0; s < steps; s++) { const t = A.map((x, i) => x + B[i] + (from[i] === null ? 0 : carry[from[i]])); sum = t.map(v => v & 1); carry = t.map(v => v >> 1); }
  return { sum, carry, total: numberOf(sum) };
}
export const CHAIN = [null, 0, 1, 2];
export const chained = from => from.join() === CHAIN.join();
// Every block takes over its bit at the tick, but the block "deaf" does not hear it.
export const ticked = (old, next, deaf = -1) => old.map((b, i) => (i === deaf ? b : next[i]));
export const WIDTHS = [4, 8, 16, 32, 64], most = w => 2 ** w - 1;
export const COUNTS = [
  { ask: 'The age of a person, up to 120 years', need: 120, told: 'Eight bits count to 255. Many home computers and game consoles of the 1980s worked with 8 bits.' },
  { ask: 'The points in a game, up to 50,000', need: 50000, told: 'Sixteen bits count to 65,535. Around 1990, many game consoles worked with 16 bits.' },
  { ask: 'All the people on Earth, more than 8 billion', need: 8.2e9, told: '32 bits stop at about 4 billion, so you need 64. That is what phones and computers use today. They count to more than 18 billion billion.' },
];
export const smallest = need => WIDTHS.find(w => most(w) >= need);
