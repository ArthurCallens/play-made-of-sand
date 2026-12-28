// The parts of a core, the wires between them, and what every kind of order does with them. Pure data and functions.
// PLACE: [x, y, width, height] on a field of 10 by 10. The empty streets between the parts are for the wires.
export const PLACE = {
  l2: [0, 0, 10, 1.7], icache: [0, 2.4, 2.8, 2], fetch: [3.6, 2.4, 2.8, 2], decode: [7.2, 2.4, 2.8, 2],
  plan: [0, 5.1, 2.8, 2], regs: [3.6, 5.1, 2.8, 2], calc: [7.2, 5.1, 2.8, 2], load: [0, 7.8, 2.8, 2.2], dcache: [3.6, 7.8, 2.8, 2.2], clock: [7.2, 7.8, 2.8, 2.2],
};
// Every wire: the part it leaves, the part it goes to, and its corners.
export const LINKS = {
  line: { from: 'fetch', to: 'icache', at: [[3.6, 3.4], [2.8, 3.4]] },
  fill: { from: 'l2', to: 'icache', at: [[1.4, 1.7], [1.4, 2.4]] },
  order: { from: 'icache', to: 'decode', at: [[2.2, 4.4], [2.2, 4.54], [8.2, 4.54], [8.2, 4.4]] },
  jump: { from: 'decode', to: 'fetch', at: [[7.2, 2.9], [6.4, 2.9]] },
  ready: { from: 'decode', to: 'plan', at: [[8.9, 4.4], [8.9, 4.96], [1.4, 4.96], [1.4, 5.1]] },
  go: { from: 'plan', to: 'regs', at: [[2.8, 5.7], [3.6, 5.7]] },
  a: { from: 'regs', to: 'calc', at: [[6.4, 5.45], [7.2, 5.45]] },
  b: { from: 'regs', to: 'calc', at: [[6.4, 6.1], [7.2, 6.1]] },
  answer: { from: 'calc', to: 'regs', at: [[7.2, 6.75], [6.4, 6.75]] },
  test: { from: 'calc', to: 'fetch', at: [[7.6, 5.1], [7.6, 4.75], [6.8, 4.75], [6.8, 3.8], [6.4, 3.8]] },
  where: { from: 'plan', to: 'load', at: [[0.8, 7.1], [0.8, 7.8]] },
  number: { from: 'regs', to: 'load', at: [[3.6, 6.7], [3.2, 6.7], [3.2, 7.3], [1.7, 7.3], [1.7, 7.8]] },
  loaded: { from: 'load', to: 'regs', at: [[2.4, 7.8], [2.4, 7.55], [5, 7.55], [5, 7.1]] },
  ask: { from: 'load', to: 'dcache', at: [[2.8, 8.2], [3.6, 8.2]] },
  put: { from: 'load', to: 'dcache', at: [[2.8, 8.9], [3.6, 8.9]] },
  got: { from: 'dcache', to: 'load', at: [[3.6, 9.6], [2.8, 9.6]] },
  more: { from: 'l2', to: 'dcache', at: [[10, 0.8], [10.2, 0.8], [10.2, 10.2], [5, 10.2], [5, 10]] },
};

// The example: a game. The score is in place 8 of the memory, and every coin is worth 5 points.
export const PROGRAM = [
  { kind: 'load', text: 'LOAD R1 ← place 8' }, { kind: 'sum', text: 'ADD R1 ← R1 + R2', op: '+', to: 'R1', a: 'R1', b: 'R2' }, { kind: 'store', text: 'STORE place 8 ← R1' },
  { kind: 'sum', text: 'SUB R3 ← R3 − R4', op: '−', to: 'R3', a: 'R3', b: 'R4' }, { kind: 'if', text: 'IF R3 ≠ 0 → line 1' },
];
export const START = { regs: { R1: 0, R2: 5, R3: 2, R4: 1 }, score: 20 };
const WHY = ['The game first needs the old score.', 'The player has picked up a coin, so 5 points are added.', 'The new score has to go back to the memory.', 'There is one coin less to pick up.', 'Are there more coins? Then the program starts again.'];

// All steps of the whole program. links: [wire, what is on it]. regs and score: how things stand after the step.
export function story() {
  const steps = [], r = { ...START.regs }; let score = START.score, line = 0, first = true, cold = true;
  const step = (parts, links, text) => steps.push({ line, kind: PROGRAM[line].kind, parts, links, text, regs: { ...r }, score });
  for (let guard = 0; line < PROGRAM.length && guard < 50; guard++) {
    const o = PROGRAM[line], n = line + 1, name = o.text.split(' ')[0];
    if (first) step(['fetch', 'icache', 'l2'], [['line', n], ['fill', 'lines 1 – 5']], '<b>Fetch asks for line 1.</b> The cache for orders is still empty, so the lines first come from the larger cache. After this, they are all close by.');
    else step(['fetch', 'icache'], [['line', n]], `<b>Fetch asks for line ${n}.</b> ${WHY[line]}`);
    first = false;
    step(['icache', 'decode'], [['order', o.text]], `<b>Decode reads the bits, and sees that this is ${/^[AIO]/.test(name) ? 'an' : 'a'} ${name}.</b> Now it knows which parts have to work.`);
    step(['decode', 'plan'], [['ready', name]], o.kind === 'load' ? '<b>The planner checks if the order can start.</b> It does not need any register first, so it can go.' : `<b>The planner checks if the numbers are ready.</b> This order needs ${o.kind === 'sum' ? `${o.a} and ${o.b}` : o.kind === 'store' ? 'R1' : 'R3'}, and no other order is still working on ${o.kind === 'sum' ? 'them' : 'it'}.`);
    if (o.kind === 'load') {
      step(['plan', 'load', 'dcache'], [['where', 'place 8'], ['ask', 'place 8']], '<b>Load and store gets the address, and asks the cache for place 8.</b> The part that calculates has nothing to do now.');
      if (cold) step(['l2', 'dcache'], [['more', score]], '<b>The cache does not have place 8 yet. This is a miss.</b> The number comes from the larger cache, and that takes longer. From now on, the small cache has it too.'); cold = false;
      r.R1 = score; step(['dcache', 'load', 'regs'], [['got', score], ['loaded', score]], `<b>The number ${score} comes back, and register R1 keeps it.</b>`);
    } else if (o.kind === 'sum') {
      const x = r[o.a], y = r[o.b], sum = o.op === '+' ? x + y : x - y;
      step(['plan', 'regs', 'calc'], [['go', name], ['a', x], ['b', y]], `<b>The registers send ${o.a} and ${o.b} to the part that calculates.</b> It gets ${x} and ${y}.`);
      r[o.to] = sum; step(['calc', 'regs'], [['answer', sum]], `<b>${x} ${o.op} ${y} = ${sum}. The answer goes back, and register ${o.to} keeps it.</b> The memory was not needed at all.`);
    } else if (o.kind === 'store') {
      step(['plan', 'regs', 'load'], [['go', name], ['where', 'place 8'], ['number', r.R1]], `<b>Load and store gets two things: the address, and the number ${r.R1} from R1.</b>`);
      score = r.R1; step(['load', 'dcache'], [['ask', 'place 8'], ['put', score]], `<b>The cache writes ${score} in place 8.</b> No register changes. The slow memory gets the new number later, when there is time.`);
    } else {
      step(['plan', 'regs', 'calc'], [['go', name], ['a', r.R3]], `<b>The registers send R3, and the part that calculates compares it with 0.</b> Fetch did not wait for this: it already guessed that the program goes back to line 1.`);
      const yes = r.R3 !== 0; step(['calc', 'fetch'], [['test', yes ? 'yes' : 'no']], yes ? '<b>R3 is not 0, so the guess was right.</b> No time was lost, and the program goes on at line 1.' : `<b>R3 is 0, so this time the guess was wrong.</b> The core throws away the orders it started too early. All coins are picked up, and the score is ${score}.`);
      if (yes) { line = 0; continue; }
    }
    line++;
  }
  return steps;
}

// What each kind of order uses. The wires come from the second time that the program runs, when nothing is missing in the caches.
const used = kind => { const all = story(), l = all.filter((s, i) => s.kind === kind && i > all.findIndex(q => q.kind === 'if')); const first = l.filter(s => s.line === l[0].line); return { parts: [...new Set(first.flatMap(s => s.parts))], links: [...new Set(first.flatMap(s => s.links.map(([id]) => id)))] }; };
export const KINDS = [
  { id: 'sum', name: 'Sum', like: 'ADD, SUB, times, AND, OR, smaller than', text: 'Two numbers go from the registers to the part that calculates, and the answer comes back. The memory rests.' },
  { id: 'load', name: 'Load', like: 'LOAD', text: 'A number comes from the memory to a register. The part that calculates rests.' },
  { id: 'store', name: 'Store', like: 'STORE', text: 'A number goes from a register to the memory. No register changes.' },
  { id: 'if', name: 'If', like: 'IF ≠ 0, IF smaller', text: 'A number is compared. Only the answer “yes” or “no” goes to Fetch, and that decides which line comes next.' },
  { id: 'jump', name: 'Jump', like: 'JUMP', text: 'The new line number is already in the order. So Decode sends it straight back to Fetch, and all the other parts rest.', parts: ['fetch', 'icache', 'decode'], links: ['line', 'order', 'jump'] },
].map(k => (k.links ? k : { ...k, ...used(k.id) }));
