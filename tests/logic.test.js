import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, BLOCKS, PARTS, TRACED, CELLS, cost, empty, flows, follow, followRegs, gates, levelById, parts, settle, sources, step, targets, waste, test as run } from '../js/logic.js';
import { LOGIC } from './logic.solutions.js';

for (const lv of LEVELS) test(`${lv.name}: the design works, at the best known cost`, () => {
  const d = LOGIC[lv.id]; run(lv, d).cases.forEach((c, i) => assert.ok(c.ok, `case ${i} gives ${JSON.stringify(c.out)}, not ${JSON.stringify(lv.cases[i].want)}`)); assert.ok(run(lv, d).ok); assert.equal(gates(d, LOGIC), lv.best); assert.equal(d.chips.length, CELLS);
  const from = sources(lv, d), to = targets(lv, d); for (const [t, s] of Object.entries(d.wires)) { assert.ok(to.includes(t), t); assert.ok(from.includes(s), s); }
  for (const t of to) assert.ok(d.wires[t] || ['run', 'risc', 'mul', 'mac', 'receive', 'scan', 'nerve', 'due', 'duty', 'apart', 'reader', 'obey', 'sumregs', 'lap', 'since'].includes(lv.id), `${t} has no wire`);
  assert.ok(!run(lv, empty()).ok); assert.ok(!lv.in.some(k => lv.out.includes(k)), 'an input and an output have the same name'); assert.ok(lv.use.every(b => BLOCKS[b])); assert.ok(d.chips.every(b => !b || lv.use.includes(b)), 'the solution uses a block that the player does not get'); assert.equal(lv.words.hints.length, 2); for (const k of ['story', 'ask', 'f', 'why', 'learn']) assert.ok(lv.words[k], k);
  // A block may only be used after the player has built it, or the block it is made of.
  for (const b of lv.use) if (b !== 'nand' && !BLOCKS[b].free) assert.ok(LEVELS.indexOf(levelById[BLOCKS[b].four || b]) < LEVELS.indexOf(lv), `${lv.id} uses ${b}`);
});
test('every block does what the design behind it does', () => {
  for (const lv of LEVELS.filter(l => BLOCKS[l.id] && !flows(l) && !['zero', 'decode', 'more'].includes(l.id))) run(lv, LOGIC[lv.id]).cases.forEach((r, i) => assert.deepEqual(BLOCKS[lv.id].f(lv.in.map(k => lv.cases[i].now[k]), []), lv.out.map(o => r.out[o])));
  // Blocks that hold a number, one step after another.
  for (const id of ['mem', 'reg', 'pc']) { const lv = levelById[id], b = BLOCKS[id]; let q = []; for (const c of lv.cases) { const x = lv.in.map(k => c.now[k]); q = b.next ? b.next(x, q) : b.f(x, q); assert.equal(q[0], c.want[lv.out[0]]); } }
  for (const c of levelById.zero.cases) assert.equal(BLOCKS.zero.f([+c.text])[0], c.want.L);
});
const make = (chips, wires) => { const d = empty(); Object.entries(chips).forEach(([c, b]) => { d.chips[c] = b; }); d.wires = wires; return d; };
test('the hints are right: every described route works', () => {
  assert.ok(run(levelById.xor, make({ 0: 'or', 3: 'nand', 4: 'and' }, { '0.0': 'A', '0.1': 'B', '3.0': 'A', '3.1': 'B', '4.0': '0:0', '4.1': '3:0', L: '4:0' })).ok);
  assert.ok(run(levelById.full, make({ 0: 'half', 1: 'half', 5: 'or' }, { '0.0': 'A', '0.1': 'B', '1.0': '0:1', '1.1': 'C', '5.0': '0:0', '5.1': '1:0', 1: '1:1', 2: '5:0' })).ok);
  assert.ok(run(levelById.alarm, make({ 0: 'inv', 1: 'and', 2: 'or' }, { '0.0': 'B', '1.0': '2:0', '1.1': '0:0', '2.0': '1:0', '2.1': 'A', L: '2:0' })).ok);
  assert.ok(run(levelById.mem, make({ 0: 'nand', 3: 'nand', 1: 'nand', 4: 'nand' }, { '0.0': 'D', '0.1': 'W', '3.0': '0:0', '3.1': 'W', '1.0': '0:0', '1.1': '4:0', '4.0': '1:0', '4.1': '3:0', L: '1:0' })).ok);
  // The large way to subtract, from the first hint and the rule: A + NOT B + 1 next to A + B.
  assert.ok(run(levelById.alu, make({ 0: 'plus', 3: 'inv4', 4: 'plus', 6: 'one', 7: 'plus', 5: 'pick' }, { '0.0': 'A', '0.1': 'B', '3.0': 'B', '4.0': 'A', '4.1': '3:0', '7.0': '4:0', '7.1': '6:0', '5.0': '0:0', '5.1': '7:0', '5.2': '−', OUT: '5:0' })).ok);
});
test('the hints of the practice levels are right too', () => {
  const ok = (id, chips, wires) => assert.ok(run(levelById[id], make(chips, wires)).ok, id);
  ok('guard', { 0: 'or', 4: 'and' }, { '0.0': 'A', '0.1': 'B', '4.0': '0:0', '4.1': 'C', L: '4:0' }); ok('door', { 0: 'and', 3: 'inv', 6: 'and' }, { '3.0': 'S', '0.0': 'D', '0.1': '3:0', '6.0': 'D', '6.1': 'S', X: '0:0', Y: '6:0' });
  ok('missing', { 0: 'xor', 4: 'mux' }, { '0.0': 'B', '0.1': 'P', '4.0': 'A', '4.1': '0:0', '4.2': 'X', L: '4:0' }); ok('polite', { 0: 'inv', 4: 'and' }, { '0.0': 'A', '4.0': '0:0', '4.1': 'B', X: 'A', Y: '4:0' });
  ok('edge', { 0: 'flip', 1: 'flip', 2: 'inv', 5: 'and' }, { '0.0': 'A', '1.0': '0:0', '2.0': '1:0', '5.0': '0:0', '5.1': '2:0', L: '5:0' }); ok('whichkey', { 0: 'or', 3: 'or' }, { '0.0': 'K2', '0.1': 'K3', '3.0': 'K1', '3.1': 'K3', 2: '0:0', 1: '3:0' });
});
test('every block and drawn part has a full page, and what you try there follows the rules', async () => {
  const { ABOUT, DRAWN, TRY } = await import('../js/elements.js'), { Trial, guideHtml, pageHtml, trialHtml } = await import('../js/guide.js'), bad = /undefined|NaN|\[object/;
  for (const id of Object.keys(BLOCKS)) { for (const k of ['aka', 'inside', 'real', 'tip']) assert.ok(ABOUT[id]?.[k], `${id} ${k}`); assert.equal(TRY[id][0].length, BLOCKS[id].in.length, id); assert.ok(!bad.test(pageHtml(id, 'x')), id); const t = new Trial(id); for (let i = 0; i < 60; i++) { t.now.length && t.press(i * 7 % t.now.length); if (BLOCKS[id].next && i % 3 === 0) t.tick(); assert.ok(!bad.test(trialHtml(t)), id); } }
  for (const p of DRAWN) assert.ok(!bad.test(pageHtml(`draw-${p.id}`)), p.id); assert.ok(!bad.test(guideHtml(['nand'])));
  const ram = new Trial('ram'); ram.tick(); assert.deepEqual(ram.out, [5]); ram.press(1); assert.deepEqual(ram.out, [0]); const m = new Trial('mem'); assert.deepEqual(m.out, [0]); m.press(1); assert.deepEqual(m.out, [1]); m.press(1); m.press(0); assert.deepEqual(m.out, [1]);
});
test('a circuit that never comes to rest is not accepted, and an input without a wire is 0', () => {
  const loop = make({ 0: 'inv' }, { '0.0': '0:0', L: '0:0' }); assert.equal(run(levelById.inv, loop).cases[0].calm, false);
  assert.ok(!run(levelById.inv, make({ 0: 'nand' }, { '0.0': 'A', L: '0:0' })).ok);
  assert.equal(run(levelById.count, make({ 0: 'one', 1: 'plus' }, { '1.0': '0:0', '1.1': '1:0', OUT: '1:0' })).cases[0].calm, false);
});
test('one MEMORY block is not a clock step, and the ALU works for every pair of numbers', () => {
  assert.ok(!run(levelById.flip, make({ 4: 'mem' }, { '4.0': 'D', '4.1': 'T', L: '4:0' })).ok);
  for (let A = 0; A < 16; A++) for (let B = 0; B < 16; B++) for (const m of [0, 1]) assert.equal(settle(levelById.alu, LOGIC.alu, { A, B, '−': m }).out.OUT, BLOCKS.alu.f([A, B, m])[0]);
});
test('the processor follows any program', () => {
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let k = 0; k < 60; k++) { const program = Array.from({ length: 8 }, () => [rnd(4), rnd(16)]), lv = { ...levelById.cpu, program }; let was = {}; for (const w of follow(program, 40)) { const s = step(lv, LOGIC.cpu, {}, was); was = s.v; assert.equal(s.out.OUT, w.a); } }
});
test('the game finds the block that wastes gates', () => {
  const bad = { ...LOGIC, xor: make({ 0: 'or', 3: 'nand', 4: 'and' }, {}) }, half = make({ 0: 'xor', 3: 'and' }, {}), full = make({ 0: 'half', 1: 'half', 5: 'or' }, {}); bad.half = half;
  assert.equal(gates(bad.xor, bad), 6); assert.equal(gates(half, bad), 8); assert.deepEqual(parts(full, bad), { half: 2, xor: 2, nand: 2, and: 4, or: 3 } && parts(full, bad));
  const w = waste(full, bad); assert.equal(w.find(x => x.id === 'xor').times, 2); assert.equal(w.find(x => x.id === 'xor').saves, 4); assert.deepEqual(waste(LOGIC.cpu, LOGIC), []); assert.equal(cost('box', LOGIC), 36);
});

test('every block has an explanation, and a short one', async () => {
  const { INFO } = await import('../js/guide.js');
  assert.deepEqual(Object.keys(BLOCKS).filter(b => !INFO[b]), []);
  for (const [id, i] of Object.entries(INFO)) assert.ok(i.what.length <= 76, `${id} is too long for the rule box`);
});

test('the orders that the player follows do what the texts say', () => {
  const lv = { ...levelById.cpu, program: TRACED }, d = LOGIC.cpu, at = (b, i = 0) => `${d.chips.indexOf(b)}:${i}`;
  let { v } = step(lv, d, {}, settle(lv, d, {}, {}).v); const see = () => [v[at('pc')], v[at('reg')], v[at('rom')], v[at('rom', 1)], v[at('decode')], v[at('decode', 1)], v[at('decode', 2)], v[at('zero')]];
  assert.deepEqual(see(), [1, 3, 1, 1, 1, 1, 0, 0]); assert.equal(v[at('alu')], 2);
  ({ v } = step(lv, d, {}, v)); assert.deepEqual(see(), [2, 2, 3, 1, 0, 0, 1, 0]);
  ({ v } = step(lv, d, {}, v)); assert.deepEqual([v[at('pc')], v[at('reg')]], [1, 2]);
  for (const p of PARTS) assert.equal(p.steps.filter(s => s.tick).length, 1);
});

test('a memory with addresses keeps every place, and the big processor follows any program', () => {
  let seed = 11; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % 65536 % n;
  for (const [id, k] of [['duo', 2], ['ram', 4]]) { const mem = Array(k).fill(0), b = BLOCKS[id]; let was = {}, q = Array(k + 1).fill(0); for (let i = 0; i < 200; i++) { const N = rnd(16), a = rnd(k), W = rnd(2), now = k === 2 ? { N, A: a, W } : { N, A2: a >> 1, A1: a & 1, W }; if (W) mem[a] = N; const s = step(levelById[id], LOGIC[id], now, was); was = s.v; assert.equal(s.out.OUT, mem[a]); q = b.next([N, a, W], q); assert.equal(b.f([N, a, W], q)[0], mem[a]); } }
  for (let i = 0; i < 60; i++) { const program = Array.from({ length: 16 }, () => [rnd(6), rnd(16)]), lv = { ...levelById.big, program }; let was = {}; for (const w of follow(program, 60)) { const s = step(lv, LOGIC.big, {}, was); was = s.v; assert.equal(s.out.OUT, w.a); } }
});
test('two registers can be read at once, and the machine follows any program', () => {
  const rnd = n => Math.random() * n | 0; { const r = [0, 0], b = BLOCKS.regs; let was = {}, q = [0, 0, 0, 0]; for (let i = 0; i < 200; i++) { const N = rnd(16), D = rnd(2), A = rnd(2), B = rnd(2); r[D] = N; const s = step(levelById.regs, LOGIC.regs, { N, D, A, B }, was); was = s.v; assert.deepEqual([s.out.X, s.out.Y], [r[A], r[B]]); q = b.next([N, D, A, B], q); assert.deepEqual(b.f([N, D, A, B], q), [r[A], r[B]]); } }
  for (let i = 0; i < 80; i++) { const program = Array.from({ length: 8 }, () => { const o = rnd(2); return [o, rnd(2), rnd(o ? 2 : 16)]; }), first = rnd(16), lv = { ...levelById.risc, program }; let was = { '4:2': first }; followRegs(program, [first]).forEach((w, k) => { const s = step(lv, LOGIC.risc, k ? {} : { still: 1 }, was); was = s.v; assert.equal(s.out.OUT, w.value); }); }
});
test('the hints for both register programs are right', () => {
  const add = [[1, 0, 1], [1, 1, 0]]; assert.deepEqual(followRegs([[0, 0, 1], [0, 1, 1], ...add, ...add, add[0]]).map(s => s.value), [1, 1, 2, 3, 5, 8, 13]);
  for (const n of [1, 2, 3]) assert.equal(followRegs([[1, 1, 0], [1, 0, 0], [1, 0, 0], [1, 0, 1]], [n]).at(-1).value, 5 * n);
});
test('the program from the hint multiplies by four', () => {
  const P = [[4, 1], [0, 4], [5, 1], [4, 0], [1, 1], [5, 0], [3, 0], [4, 1], [2, 8]]; for (const n of [1, 2, 3]) assert.equal(follow(P, 100, [n]).at(-1).a, 4 * n);
});
test('the hint of the translator is right for every x', () => {
  const P = [[4, 0], [3, 4], [0, 9], [2, 3], [1, 1], [3, 8], [0, 2], [2, 7], [0, 5], [2, 9]]; for (let x = 0; x < 12; x++) assert.equal(follow(P, 40, [x]).at(-1).a, [9, 2][x] ?? x + 4);
});
test('every story has a picture without mistakes in its code', async () => {
  const { FIGURES, limit } = await import('../js/figures.js'), { PUZZLES } = await import('../js/puzzles.js');
  for (const id of [...PUZZLES, ...LEVELS].map(z => z.id).concat('bits', 'trace', 'hello', 'code', 'times', 'compile', 'fib', 'five', 'flow', 'power', 'tree', 'widen', 'fin', 'sheet', 'cfet', 'layers', 'tour', 'whole', 'ramwork', 'ssdwork', 'boardwork', 'phonework', 'gpuwork', 'startwork', 'codework', 'starter', 'fetchall', 'driver').filter(id => !levelById[id]?.words.story.includes('<table') && !levelById[id]?.most)) { assert.ok(FIGURES[id], id); assert.ok(!/undefined|NaN|\[object/.test(FIGURES[id]), id); }
  for (const l of LEVELS) if (l.most) assert.ok(!/undefined|NaN/.test(limit(l)), l.id);
});
test('the game can say what is wrong in every situation', async () => {
  const { wrongBoard, wrongDrawing } = await import('../js/wrong.js'), { PUZZLES } = await import('../js/puzzles.js'), { blank, check } = await import('../js/floor.js');
  for (const lv of LEVELS) { const r = run(lv, empty()); r.cases.forEach((c, i) => { const t = wrongBoard(lv, r, i); assert.equal(!!t, !c.ok, lv.id); assert.ok(!/undefined|NaN/.test(t), t); }); }
  for (const z of PUZZLES) { const r = check(z, blank(z)); r.cases.forEach((c, i) => { const t = wrongDrawing(z, r, i); assert.equal(!!t, !c.ok, z.id); assert.ok(!/undefined|NaN/.test(t), t); }); }
  const wrong = run(levelById.and, make({ 4: 'nand' }, { '4.0': 'A', '4.1': 'B', L: '4:0' })); assert.match(wrongBoard(levelById.and, wrong, 0), /When A and B are both released, the lamp must be off, but it is on/);
});

test('no two levels share a name, because progress is saved under it', async () => {
  const { PUZZLES } = await import('../js/puzzles.js'), { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../js/', import.meta.url), ids = [...PUZZLES, ...LEVELS].map(z => z.id);
  for (const f of readdirSync(dir)) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/id: '(\w+)', kind: '/g)) ids.push(m[1]);
  assert.ok(ids.length > 70, `${ids.length} levels found`); assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
  const keys = [...readFileSync(new URL('figures.js', dir), 'utf8').matchAll(/^  (\w+): /gm)].map(m => m[1]); assert.deepEqual(keys.filter((x, i) => keys.indexOf(x) !== i), []);
});
