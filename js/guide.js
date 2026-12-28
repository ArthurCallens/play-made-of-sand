// The player's own reference: what every block and every drawn part does, in one or two sentences.
import { BLOCKS } from './logic.js';
import { gateSvg } from './symbols.js';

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
const PARTS = [
  ['<i class="ink n"></i>', 'Blue silicon', 'It has extra electrons, so it conducts.'],
  ['<i class="ink p"></i>', 'Pink silicon', 'It has gaps where electrons are missing. It also conducts, but only half as well as blue.'],
  ['<i class="ink m"></i>', 'Metal', 'It conducts very well, and it connects blue and pink without a border.'],
  ['<i class="ink p"></i><i class="ink n"></i>', 'Diode', 'This is the border where pink touches blue. Current can go from pink to blue, but not back.'],
  ['<i class="ink n"></i><i class="ink g"></i><i class="ink n"></i>', 'Blue switch', 'A gate line crosses blue. It lets current through when the button is pressed.'],
  ['<i class="ink p"></i><i class="ink g"></i><i class="ink p"></i>', 'Pink switch', 'A gate line crosses pink. It lets current through when the button is not pressed.'],
];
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
  ['Assembly code', 'A program that is written in orders of the processor. An assembler translates it into bits.'],
];
const NUMBERS = ['one', 'inv4', 'plus', 'pick', 'box', 'alu', 'reg', 'pc', 'zero', 'decode', 'rom', 'duo', 'ram', 'more', 'regs', 'orders', 'less', 'mul', 'cap', 'pages'], ONES = Object.keys(INFO).filter(b => !NUMBERS.includes(b));

// Every combination of a small block: inputs on the left, output on the right.
function table(b) {
  const { in: ins, out, f, next } = BLOCKS[b]; if (next || b === 'mem' || NUMBERS.includes(b) || ins.length > 2 || out.length > 1) return '';
  return `<div class="truth">${Array.from({ length: 1 << ins.length }, (_, k) => { const v = ins.map((_, i) => k >> (ins.length - 1 - i) & 1); return `<span>${v.join(' ')} → <b>${f(v)[0]}</b></span>`; }).join('')}</div>`;
}
const row = b => `<article class="entry"><div class="pic">${gateSvg(b, BLOCKS[b])}</div><div><h3>${BLOCKS[b].name}</h3><p>${INFO[b].what}${INFO[b].more ? ` ${INFO[b].more}` : ''}</p>${table(b)}</div></article>`;
const section = (title, rows) => (rows.length ? `<h3 class="part">${title}</h3>${rows.join('')}` : '');

export const short = b => `<div class="about">${gateSvg(b, BLOCKS[b])}<p><b>${BLOCKS[b].name}</b> ${INFO[b].what.replace(/^It /, '')}</p></div>`;
// here: the blocks of this level, shown first. first: the one the player asked about.
export function guideHtml(here = [], first = null) {
  const mine = [...here].sort((a, b) => (b === first) - (a === first)), rest = l => l.filter(b => !here.includes(b)).map(row);
  const parts = PARTS.map(([pic, name, text]) => `<article class="entry"><div class="pic inkpic">${pic}</div><div><h3>${name}</h3><p>${text}</p></div></article>`);
  const words = WORDS.map(([name, text]) => `<article class="entry word"><div><h3>${name}</h3><p>${text}</p></div></article>`);
  return section('Blocks in this level', mine.map(row)) + (here.length ? '' : section('Drawing on silicon', parts)) + section(here.length ? 'Other blocks with ones and zeros' : 'Blocks with ones and zeros', rest(ONES)) + section(here.length ? 'Other blocks with numbers' : 'Blocks with numbers', rest(NUMBERS)) + (here.length ? section('Drawing on silicon', parts) : '') + section('Words', words);
}
