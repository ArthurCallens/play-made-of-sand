// The workshop: free boards and programs, without a task. Three of each are kept in the save.
import { BLOCKS } from './logic.js';

const story = (a, b) => ({ story: `<p>Here you build whatever you like. There is no task, and nothing can go wrong.</p>${a}`, ask: b, f: '', why: '', hints: ['', ''], learn: '' });
const BOARD = '<p>Tap an empty place to put a block there. Drag from one pin to another to make a wire. The buttons on the left are your inputs, and on the right you see the answers.</p>';
export const BENCHES = [
  { id: 'bits', after: 'nand', name: 'Switches and lamps', lv: { in: ['A', 'B', 'C', 'D'], out: ['W', 'X', 'Y', 'Z'], tick: true, groups: [['Gates', ['nand', 'inv', 'and', 'or', 'xor']], ['Adding', ['half', 'full', 'mux', 'one']], ['Memory', ['flip', 'mem']]], words: story(`${BOARD}<p>You could make a dice, a lock with a code, or a race between two players.</p>`, '<b>Build what you like.</b> Tap a button on the left to press it.') } },
  { id: 'nums', after: 'add', name: 'Numbers', lv: { in: ['A', 'B', 'S', 'T'], bits: ['S', 'T'], out: ['X', 'Y'], num: true, tick: true, groups: [['Calculate', ['plus', 'alu', 'mul', 'inv4', 'one']], ['Choose', ['pick', 'less', 'zero']], ['Remember', ['box', 'reg', 'duo', 'ram']], ['Gates', ['nand', 'inv', 'and', 'or', 'flip']]], words: story(`${BOARD}<p>A and B are numbers from 0 to 15, and every tap adds 1. S and T are switches. You could make a stopwatch, a score board or your own calculator.</p>`, '<b>Build what you like.</b> A and B are numbers, and S and T are switches.') } },
  { id: 'prog', after: 'hello', name: 'Programs', task: { kind: 'code', free: true, lines: 12, tries: [[0, 0]], words: story('<p>Write a program for your own processor. Tap a place in the memory to choose the number that it holds at the start.</p><p>A program ends when a line jumps to itself. You could count, multiply, or divide by five.</p>', '<b>Write what you like.</b> Tap a place to choose its number at the start.') } },
];
export const SLOTS = [1, 2, 3], keyOf = (bench, k) => `my-${bench}-${k}`;
// The level that gives you a block. Most blocks have the name of their level.
const FROM = { plus: 'add', box: 'mem', pick: 'mux', less: 'cmp', inv4: 'inv', one: 'nand' };
export const benchOpen = (bench, done) => !!done[BENCHES.find(x => x.id === bench).after];
// done: what the player solved, so that only those blocks are there. Without it, all blocks are.
export function shopLevel(bench, k, done = null) { const b = BENCHES.find(x => x.id === bench), groups = b.lv?.groups.map(([t, list]) => [t, list.filter(i => !done || done[FROM[i] || i])]).filter(g => g[1].length), id = keyOf(bench, k), name = `${b.name} ${k}`; return b.lv ? { ...b.lv, groups, id, name, kind: 'logic', free: true, cases: [], best: 0, use: groups.flatMap(g => g[1]) } : { ...b.task, id, name, best: 0 }; }
// What is in a slot, in a few words.
export function inSlot(save, bench, k) { const d = save.drafts[keyOf(bench, k)]; if (!d) return 'Empty'; const n = Array.isArray(d) ? d.filter(([o, x]) => o || x).length : d.chips.filter(Boolean).length; return n ? `${n} ${Array.isArray(d) ? 'line' : 'block'}${n === 1 ? '' : 's'}` : 'Empty'; }
// What the lamps do for every combination of the buttons that are connected. Only for a board without a memory.
export function tableOf(lv, d, settle) {
  const used = lv.in.filter(k => Object.values(d.wires).includes(k)), out = lv.out.filter(o => d.wires[o]); if (!out.length || !used.length || d.chips.some(b => b && (BLOCKS[b].next || b === 'mem'))) return null;
  return { used, out, rows: Array.from({ length: 1 << used.length }, (_, i) => { const now = Object.fromEntries(used.map((k, j) => [k, i >> (used.length - 1 - j) & 1])); return { now, out: settle(lv, d, now).out }; }) };
}
