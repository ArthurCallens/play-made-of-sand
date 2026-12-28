// The player's own reference: what every block and every drawn part does, in one or two sentences.
import { BLOCKS, SHORT, say } from './logic.js';
import { gateSvg } from './symbols.js';
import { ABOUT, DEMO, DRAWN, TRY } from './elements.js';

// what: fits in the rule box of a level. more: extra lines for the overview.
export const INFO = {
  nand: { what: 'It gives 0 only when both inputs are 1. Otherwise it gives 1.', more: 'The power for a 1 comes from the battery, not from the inputs. Every block is connected to plus and minus, but the board does not show those wires.' },
  inv: { what: 'It gives the opposite: 0 becomes 1, and 1 becomes 0.' },
  and: { what: 'It gives 1 only when both inputs are 1.' },
  or: { what: 'It gives 1 when at least one input is 1.' },
  xor: { what: 'It gives 1 when the two inputs are different.' },
  half: { what: 'It counts how many of its 2 inputs are 1.', more: 'When one input is 1, only output 1 is on. When both are 1, only output 2 is on.' },
  full: { what: 'It counts how many of its 3 inputs are 1.', more: 'Output 1 is worth one, and output 2 is worth two. When all three inputs are 1, both outputs are on, because 2 + 1 = 3.' },
  mux: { what: 'It passes on A when S is 0, and B when S is 1.' },
  mem: { what: 'It remembers a 0 or a 1. It copies D while W is 1.', more: 'While W is 0, it holds on to what it had. D is short for data, and W is short for write.' },
  flip: { what: 'It passes its input on, but only at the next tick.', more: 'Until that tick, it holds the old value. Put it in a loop, and the loop takes one step per tick.' },
  one: { what: 'It always gives 1. It has no input.' },
  inv4: { what: 'It turns a number around: it gives 15 minus that number.', more: 'A number here is made of four ones and zeros. This block changes each of them into its opposite.' },
  plus: { what: 'It adds two numbers.', more: 'Inside are four FULL blocks, and each one passes its carry on to the next. The numbers go from 0 to 15. After 15 it starts again at 0, so 15 + 1 gives 0.' },
  pick: { what: 'It passes on number A when S is 0, and number B when S is 1.' },
  box: { what: 'It passes a number on, but only at the next tick.', more: 'Until that tick, it holds the old number. Inside are four TICK blocks, one for every bit.' },
  alu: { what: 'It gives A + B when − is 0, and A − B when − is 1.', more: 'This is the calculator of the processor.' },
  reg: { what: 'It remembers a number. It takes in N at a tick, but only if W is 1.', more: 'While W is 0, it keeps the number it had. The processor keeps its total in here.' },
  pc: { what: 'It counts up by 1 at every tick. If J is 1, it jumps to N instead.', more: 'N and J can stay empty in a program that never jumps. The processor uses it to know which line of the program is next.' },
  zero: { what: 'It gives 1 when the number is 0. For other numbers it gives 0.' },
  decode: { what: 'It reads order O and tells the other blocks what to do.', more: 'Output − means subtract, W means write down the total, and J means jump. Order 0 (ADD) turns on W. Order 1 (SUB) turns on − and W. Order 2 (JUMP) turns on J. Order 3 (IF≠0) turns on J only when Z is 0.' },
  duo: { what: 'It remembers two numbers. A chooses the place, and W writes N into it.', more: 'The output shows the number in the chosen place.' },
  ram: { what: 'It remembers four numbers. A is the place, and W writes N into it.', more: 'The output shows the number in the chosen place. For the address A it uses 0 to 3. After that it starts again, so address 4 is place 0.' },
  more: { what: 'It adds two orders: L is on for LOAD, and S is on for STORE.', more: 'LOAD is order 4 and STORE is order 5. Output K tells KEEP to take a new total. It copies the W of the ORDER block, but not for STORE, because then the total must not change.' },
  regs: { what: 'It holds R0 and R1, and it shows two of them at once, on X and Y.', more: 'D chooses the register that takes in N at the tick. A chooses what you see on X, and B chooses what you see on Y. 0 means R0, and 1 means R1.' },
  orders: { what: 'It holds the program. O is the order, D the register that changes.', more: 'This one belongs to the machine with registers. O is 0 for SET and 1 for ADD. N is the number for SET, or the other register for ADD.' },
  cmp: { what: 'It compares one bit. If A and B are equal, it passes on C.', more: 'If they are different, it gives B, because then B has the 1. C is the answer from the lower bits.' },
  less: { what: 'It gives 1 when the upper number is smaller than the lower one.', more: 'When both numbers are equal, it gives 0. Inside are four parts that each compare one bit.' },
  mul: { what: 'It multiplies N by a number from 0 to 3, given as two bits.', more: 'Input 2 is worth two, and input 1 is worth one. The answer starts again at 0 after 15.' },
  cap: { what: 'It shows its number while R is 1, and at the tick it is empty.', more: 'When W is 1, it takes in N at the tick, also when R is 1. Every bit in here is one transistor with one bucket, so it takes no gates.' },
  pages: { what: 'It has four pages. W writes N on page A, but only if it is empty.', more: 'A page that is full never changes. The output shows the number on page A, and 0 means that the page is empty. Every bit in here is one transistor.' },
  rom: { what: 'It holds the program. Give it a line number, and it gives that order.', more: 'You stored four orders in the same way yourself, in the level “Storing a program”. Output O tells which order it is, and output N is the number that belongs to it.' },
};
const ink = (...k) => k.map(c => `<i class="ink ${c}"></i>`).join('');
const PICS = { n: ink('n'), p: ink('p'), m: ink('m'), diode: ink('p', 'n'), nmos: ink('n', 'g', 'n'), pmos: ink('p', 'g', 'p'), g: ink('g'), battery: '<svg class="scheme" viewBox="0 0 100 40" aria-hidden="true"><rect x="16" y="9" width="28" height="22" rx="3" style="fill:#e98436"/><rect x="44" y="9" width="36" height="22" rx="3" style="fill:#1c2731"/><rect x="11" y="15" width="6" height="10" style="fill:#98a3ad"/></svg>', lamp: '<svg class="scheme" viewBox="0 0 100 40" aria-hidden="true"><circle cx="50" cy="20" r="18" style="fill:#fff0a8"/><circle cx="50" cy="20" r="12" style="fill:#f8c437;stroke:#c98a00;stroke-width:3"/></svg>' };
// The words that the stories use.
const WORDS = [
  ['Atom', 'The smallest piece of a material. Silicon, the main part of sand, is made of silicon atoms.'],
  ['Electron', 'A very small part of an atom. Electricity is electrons that move.'],
  ['Current', 'How many electrons pass every second. It is measured in milliamps, or mA.'],
  ['Voltage', 'How hard the battery pushes the electrons. It is measured in volts, or V.'],
  ['Resistance', 'How much a material slows the electrons down.'],
  ['Circuit', 'A closed loop, from one end of the battery to the other. Current only flows when the loop is closed.'],
  ['Transistor', 'A switch without moving parts. A charge on its gate decides whether current can pass.'],
  ['Gate', 'This word has two meanings. It is the purple line that controls a transistor, and it is also a small circuit that gives one answer, such as NAND.'],
  ['Bit', 'One 1 or one 0.'],
  ['Binary', 'Numbers that are written with only ones and zeros. The places are worth 1, 2, 4, 8 and so on.'],
  ['64 bits', 'The size of the numbers in most processors today. Your own processor works with 4 bits, like the first one from 1971.'],
  ['Clock and tick', 'The clock is a wire that keeps going from 0 to 1 and back. Each time it goes to 1 is a tick, and then all blocks that remember something take over a new value. It starts at a small crystal of quartz next to the chip.'],
  ['Address', 'The number of a place in a memory, like the number of a house in a street.'],
  ['Order', 'One line of a program, such as ADD 3. Engineers call it an instruction.'],
  ['Power grid', 'The metal wires that connect every gate on a chip to plus and minus.'],
  ['Cache', 'A small, fast memory next to the processor. It keeps copies of the numbers that are used most.'],
  ['Cache line', 'A group of numbers that stand next to each other, and that always travel together from the memory to the cache.'],
  ['Hit and miss', 'A hit means that the cache has the number. A miss means that the processor has to wait for the large memory.'],
  ['Core', 'One complete processor. Most chips have several of them, and they work at the same time.'],
  ['Superscalar', 'A core that starts several orders in the same tick.'],
  ['Pixel', 'One dot of a picture. A screen has millions of them.'],
  ['Rasterizer', 'The part of a GPU that finds out which pixels are inside a shape.'],
  ['Z-buffer', 'A list with the distance of the closest shape for every pixel.'],
  ['Lane', 'One of many equal parts of a GPU that all follow the same order, each with its own number.'],
  ['GPU', 'A chip for graphics and AI, with thousands of simple cores that do the same thing at the same time.'],
  ['Weight', 'A number that says how much one input counts. An AI is made of a very large number of weights.'],
  ['DRAM', 'The large memory of a computer. Every bit is a tiny bucket of electrons that leaks and has to be filled again.'],
  ['Flash memory', 'Storage that keeps its numbers without power. The electrons are trapped inside the transistor.'],
  ['Word line and bit line', 'In a memory, a word line opens one row of buckets, and the bit lines carry their electrons in and out.'],
  ['Refresh', 'Reading a row of the RAM and writing it back, before the buckets have leaked away.'],
  ['Parity', 'An extra bit that says whether other bits are the same. With it, one lost bit can be found again.'],
  ['Wear leveling', 'Spreading the writes over an SSD, so that all parts get old at the same speed.'],
  ['Arbiter', 'A circuit that decides who may use a shared wire.'],
  ['Serial', 'Sending the bits of a number one after another over the same wire.'],
  ['Pull-up', 'A weak connection to plus. It keeps a wire at 1 until something pulls it down.'],
  ['Mask', 'A plate with holes. The light that shines through it decides where a layer of the chip is removed.'],
  ['Chiplet', 'A small chip that works together with others in one package, as if they were one large chip.'],
  ['Pipeline', 'A way to work on several orders at once. Each order is in a different step, like cars in a factory.'],
  ['Branch prediction', 'Guessing whether a jump will happen, so that the pipeline does not have to wait.'],
  ['Leaking', 'Current that gets through a transistor while it is off.'],
  ['FinFET', 'A transistor with silicon that stands up like a thin wall. The gate touches three sides of it.'],
  ['Nanosheet', 'A thin, flat layer of silicon inside a transistor, with the gate all the way around it.'],
  ['CFET', 'Two transistors of different kinds on top of each other. It is still being developed.'],
  ['Short circuit', 'A road from plus to minus with almost no resistance. A very large current runs through it, and nothing useful happens.'],
  ['Chip', 'A thin piece of silicon with transistors, and with layers of metal wires on top of them.'],
  ['Input and output', 'An input is a place where a signal goes in. An output is a place where the answer comes out.'],
  ['Carry', 'The 1 that you take with you to the next digit when you add, because the sum does not fit in one digit.'],
  ['Loop', 'Two things have this name. In a circuit, it is an output that leads back to an earlier input. In a program, it is a group of lines that is repeated.'],
  ['Jump', 'An order that sends the processor to another line, instead of the next one.'],
  ['Register', 'A very fast place for one number, right next to the part that calculates.'],
  ['Bandwidth and latency', 'Bandwidth is how much can arrive every second. Latency is how long you wait for the first piece. A truck full of disks has a lot of bandwidth, and also a lot of latency.'],
  ['Interrupt', 'A signal that makes the processor stop its work for a moment, because something else needs attention.'],
  ['Operating system', 'The program that manages all other programs, such as Windows, Android or Linux. It decides who may use the processor, the memory and the storage.'],
  ['Driver', 'A program that knows how to talk to one part of the computer, such as the SSD or the printer.'],
  ['Compiler', 'A program that translates the code of a person into orders for the processor.'],
  ['Assembly code', 'A program that is written in orders of the processor. An assembler translates it into bits.'],
];
const NUMBERS = ['one', 'inv4', 'plus', 'pick', 'box', 'alu', 'reg', 'pc', 'zero', 'decode', 'rom', 'duo', 'ram', 'more', 'regs', 'orders', 'less', 'mul', 'cap', 'pages'], ONES = Object.keys(INFO).filter(b => !NUMBERS.includes(b));

// Every combination of a small block: inputs on the left, output on the right.
function table(b) {
  const { in: ins, out, f, next } = BLOCKS[b]; if (next || b === 'mem' || NUMBERS.includes(b) || ins.length > 2 || out.length > 1) return '';
  return `<div class="truth">${Array.from({ length: 1 << ins.length }, (_, k) => { const v = ins.map((_, i) => k >> (ins.length - 1 - i) & 1); return `<span>${v.join(' ')} → <b>${f(v)[0]}</b></span>`; }).join('')}</div>`;
}
const text = b => `${INFO[b].what}${INFO[b].more ? ` ${INFO[b].more}` : ''}`;
// One line of the list. A tap opens the page of that block or part.
const entry = (id, pic, name, what, drawn) => `<button class="entry" data-do="page" data-id="${id}"><span class="pic${drawn ? ' inkpic' : ''}">${pic}</span><span><b>${name}</b><span>${what}</span></span></button>`;
const row = b => entry(b, gateSvg(b, BLOCKS[b]), BLOCKS[b].name, INFO[b].what);
const section = (title, rows) => (rows.length ? `<h3 class="part">${title}</h3>${rows.join('')}` : '');

export const short = b => `<div class="about">${gateSvg(b, BLOCKS[b])}<p><b>${BLOCKS[b].name}</b> ${INFO[b].what.replace(/^It /, '')}</p></div>`;
// here: the blocks of this level, shown first.
export function guideHtml(here = []) {
  const rest = l => l.filter(b => !here.includes(b)).map(row), parts = DRAWN.map(p => entry(`draw-${p.id}`, PICS[p.id], p.name, p.what, true));
  const words = WORDS.map(([name, t]) => `<article class="entry word"><div><h3>${name}</h3><p>${t}</p></div></article>`);
  return '<p>Tap a block or a part to read more about it, and to try it.</p>' + section('Blocks in this level', here.map(row)) + (here.length ? '' : section('Drawing on silicon', parts)) + section(here.length ? 'Other blocks with ones and zeros' : 'Blocks with ones and zeros', rest(ONES)) + section(here.length ? 'Other blocks with numbers' : 'Blocks with numbers', rest(NUMBERS)) + (here.length ? section('Drawing on silicon', parts) : '') + section('Words', words);
}
// The page of one block or part. size: what the block takes on the player's chip, and where it is made.
export function pageHtml(id, size = '') {
  const p = id.startsWith('draw-') && DRAWN.find(x => `draw-${x.id}` === id), a = p || ABOUT[id], part = (t, s) => `<h3 class="part">${t}</h3><p>${s}</p>`;
  return `<h2 id="sheet-title">${p ? p.name : BLOCKS[id].name}</h2><p class="aka">Engineers call it ${a.aka}.</p><div class="hero${p ? ' inkpic' : ''}">${p ? PICS[p.id] : gateSvg(id, BLOCKS[id])}</div><p>${p ? p.what : text(id)}</p>${p ? '' : `<div class="try" id="try"></div>${table(id)}`}${part('How it works inside', a.inside)}${part('In a real computer', a.real)}${part('Good to know', a.tip)}${size ? part('On your chip', size) : ''}`;
}
// The block itself, with buttons. It follows the same rules as on the board.
export class Trial {
  constructor(id) { const [max, start] = TRY[id], b = BLOCKS[id]; Object.assign(this, { id, b, max, now: [...start], held: Array(b.out.length + (b.places || 0)).fill(0), ticks: 0 }); this.settle(); }
  get out() { return this.held.slice(0, this.b.out.length); }
  settle() { this.b.f(this.now, this.held, { program: DEMO[this.id] }).forEach((x, i) => { this.held[i] = x; }); }
  press(i) { this.now[i] = (this.now[i] + 1) % this.max[i]; this.settle(); }
  tick() { this.held = this.b.next(this.now, this.held); this.ticks++; this.settle(); }
  // The meaning of an order in words, for the blocks that read or give one.
  get says() { const [o, d, n] = this.id === 'rom' || this.id === 'orders' ? this.out : this.now; return this.id === 'rom' ? `Line ${this.now[0]} is ${SHORT[o]} ${d}` : this.id === 'orders' ? `Line ${this.now[0]} is ${say([o, d, n])}` : this.id === 'decode' || this.id === 'more' ? `Order ${o} is ${SHORT[o]}` : ''; }
}
const sides = n => (n === 1 ? ['in'] : n === 2 ? ['upper', 'lower'] : ['upper', 'middle', 'lower']);
export function trialHtml(t) {
  const { b, max, now } = t, names = b.in.map((k, i) => k || sides(b.in.length)[i]);
  const ins = now.map((v, i) => `<button data-in="${i}" class="${max[i] === 2 && v ? 'on' : ''}"><small>${names[i]}</small><b>${v}</b></button>`).join(''), outs = t.out.map((v, i) => `<span class="${v ? 'lit' : ''}"><small>${b.out[i] || 'out'}</small><b>${v}</b></span>`).join('');
  return `<p><b>Try it.</b> ${now.length ? `Tap ${now.length > 1 ? 'the inputs' : 'the input'}${b.next ? ', and then let the clock tick' : ''}.` : 'There is nothing to press: it is always 1.'}</p><div class="io">${ins ? `<div>${ins}</div>` : ''}<i>→</i><div>${outs}</div></div>${b.places ? `<p class="held">Inside: ${t.held.slice(b.out.length).map((v, i) => (b.places > 1 ? `${t.id === 'regs' ? 'R' : t.id === 'pages' ? 'page ' : 'place '}${i} has ${v}` : v)).join(', ')}</p>` : ''}${t.says ? `<p class="held">${t.says}</p>` : ''}${b.next ? `<button class="soft" data-in="tick">Tick${t.ticks ? ` (${t.ticks})` : ''}</button>` : ''}`;
}
