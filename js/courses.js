// The courses, their chapters, and the order of all levels.
import { PUZZLES } from './puzzles.js';
import { LEVELS } from './logic.js';
import { CODE, COMPILE, HELLO, TIMES } from './program.js';
import { FIB, FIVE } from './regs.js';
import { FLOW } from './pipeline.js';
import { FORMS } from './shaping.js';
import { POWER } from './powering.js';
import { WIDE } from './widening.js';
import { TREE } from './ticking.js';
import { LAYERS } from './making.js';
import { BITS } from './bits.js';
import { TRACE } from './trace.js';
import { TOUR } from './explore.js';
import { DRIVER, EIGHT, FETCHALL, STARTER } from './device.js';
import { ODD, PLUS, SHARE } from './challenges.js';
import { BOARDWORK, CODEWORK, GPUWORK, PHONEWORK, RAMWORK, SSDWORK, STARTWORK, WHOLE } from './whole.js';
import { DiodeScene, FetScene, diodeLevel, fetLevel } from './inside.js';

// The bright color marks a level on the wafer. Behind the level itself it is only a hint of that color.
const pale = h => '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.22 + [229, 233, 237][k] * 0.78).toString(16).padStart(2, '0')).join('');
const INSIDE = [{ id: 'seediode', kind: 'inside', name: 'Inside a diode', scene: DiodeScene, play: diodeLevel }, { id: 'seefet', kind: 'inside', name: 'Inside a transistor', scene: FetScene, play: fetLevel }];
for (const z of PUZZLES) z.kind = 'draw'; for (const l of LEVELS) l.kind = 'logic';
const every = Object.fromEntries([...INSIDE, ...PUZZLES, ...LEVELS, BITS, TRACE, HELLO, CODE, TIMES, COMPILE, FIB, FIVE, FLOW, ...FORMS, POWER, WIDE, TREE, LAYERS, TOUR, WHOLE, RAMWORK, SSDWORK, BOARDWORK, PHONEWORK, GPUWORK, STARTWORK, CODEWORK, STARTER, FETCHALL, DRIVER, EIGHT, SHARE, PLUS, ODD].map(z => [z.id, z]));

const line = d => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${d}"/></svg>`;
// cover: the level whose picture stands on the start screen while nothing is done. chapters: [title, color, levels]. 'atoms' is the very first level, which has its own screen.
export const COURSES = [
  { id: 'cpu', name: 'CPU', full: 'The processor', about: 'From one atom to a processor that runs your own program.', icon: line('M9 9h14v14H9zM13 13h6v6h-6zM12 4v5M20 4v5M12 23v5M20 23v5M4 12h5M4 20h5M23 12h5M23 20h5'), chapters: [
    ['Atoms', '#d9b34a', 'atoms'], ['Wires', '#5fc2ac', 'wire wide'], ['Diodes', '#6fb9e6', 'seediode diode pair bridge'], ['Switches', '#a995ea', 'seefet tap both either rest twins join butnot'], ['Gates', '#e6c23f', 'level not half1 nand'], ['Logic', '#ef8f74', 'asblock inv power and or guard xor'],
    ['Adding', '#86c264', 'bits half oddone full add'], ['Memory', '#6f9fe8', 'door mux stay alarm mem'], ['Clock', '#e583ab', 'spots flip blink queue3 tree widen addthree lastsum count'], ['Calculator', '#eda548', 'sub oneof3 alu total'], ['Control', '#5bc0ba', 'reg pc zero decode store'], ['Processor', '#9c86e8', 'reader run obey cpu trace'], ['Programs', '#ee7f78', 'hello code'],
    ['Big memory', '#74c283', 'duo ram more big times'], ['Registers', '#c58ad6', 'regs sumregs risc fib five'], ['Pipeline', '#4fa8d8', 'pipe flow guess'], ['Cache', '#5fb98c', 'match same hit'], ['The whole CPU', '#d9b34a', 'tour']] },
  { id: 'modern', cover: 'sheet', name: 'Modern chips', full: 'Modern chips', about: 'How today’s chips are made, and why they are so small and so fast.', icon: line('M5 25h22M8 25V9M8 9h4v16M16 25V9M16 9h4v16M24 25V9M4 14h24'), chapters: [
    ['Small spaces', '#e39a5c', 'tight nor differ'], ['New transistors', '#d66b9c', 'fin sheet cfet'], ['Making a chip', '#d9b34a', 'layers cores'], ['Faster cores', '#7d8fe6', 'duet heard ready'], ['Saving power', '#74c283', 'doze'], ['A whole phone chip', '#5bc0ba', 'phonework']] },
  { id: 'gpu', cover: 'mac', name: 'GPU', full: 'The graphics chip', about: 'How a chip draws pictures, and why it is so good at AI.', icon: line('M5 8h22v13H5zM12 26h8M16 21v5M9 17l4-5 4 3 6-4'), chapters: [
    ['Drawing', '#5fb98c', 'cmp smallest window corner tri depth paint'], ['Calculating', '#eda548', 'double mul mac lanes bright nerve meet'], ['To the screen', '#6f9fe8', 'lap scan cursor frame'], ['The whole graphics chip', '#5bc0ba', 'gpuwork']] },
  { id: 'ram', cover: 'sense', name: 'RAM', full: 'The working memory', about: 'Billions of buckets that leak, and still never forget anything.', icon: line('M3 11h26v11H3zM8 14v5M13 14v5M19 14v5M24 14v5M7 22v3M12 22v3M20 22v3M25 22v3'), chapters: [
    ['Buckets', '#4fa8d8', 'cross row col'], ['Read and write', '#ef8f74', 'letgo sense'], ['Not forgetting', '#c58ad6', 'fresh since due'], ['Fast answers', '#eda548', 'burst twice banks first'], ['Repairing', '#74c283', 'check flipback mend'], ['The whole memory', '#5bc0ba', 'ramwork']] },
  { id: 'ssd', cover: 'remap', name: 'SSD', full: 'The storage', about: 'How your files survive when the power is off.', icon: line('M6 5h20v22H6zM10 9h5v5h-5zM18 9h4v5h-4zM10 18h12v5H10z'), chapters: [
    ['Cells', '#c58ad6', 'string cells gray'], ['Repairing', '#74c283', 'vote missing raid spare'], ['Writing', '#ee7f78', 'pulse tally wear notebook remap safe'], ['Staying fast', '#6f9fe8', 'queue trim clean'], ['The whole SSD', '#5bc0ba', 'ssdwork']] },
  { id: 'board', cover: 'send', name: 'Motherboard', full: 'The motherboard', about: 'How all these parts find each other and talk.', icon: line('M5 5h22v22H5zM9 9h8v8H9zM21 9v14M24 9v14M9 21h8M9 24h8'), chapters: [
    ['Sharing wires', '#6f9fe8', 'bus port polite turns most'], ['Long distances', '#e583ab', 'send receive edge begin oops again'], ['Power and heat', '#ef8f74', 'plug duty fan'], ['Working together', '#eda548', 'mail'], ['The whole motherboard', '#5bc0ba', 'boardwork']] },
  { id: 'soft', cover: 'swap', name: 'Software', full: 'Software and the operating system', about: 'How code becomes signals, and how one chip runs many apps at once.', icon: line('M4 6h24v20H4zM4 11h24M9 16l4 3-4 3M16 22h7'), chapters: [
    ['Code becomes signals', '#5fb98c', 'whichkey keys spell compile'], ['Starting up', '#eda548', 'loader boot'], ['Interruptions', '#e583ab', 'call bell'], ['Many apps at once', '#6f9fe8', 'timer twoapps swap rota wake'], ['The operating system', '#9c86e8', 'fence virt mode chain']] },
  { id: 'all', cover: 'whole', name: 'All together', full: 'The whole computer', about: 'All parts together, from your finger on a key to a picture on the screen.', icon: line('M3 6h18v13H3zM8 25h8M12 19v6M24 6h5v19h-5zM26 10h1'), chapters: [
    ['Switching on', '#eda548', 'startwork starter fetchall'], ['The way of your code', '#9c86e8', 'driver codework'], ['Everything at work', '#5bc0ba', 'whole']] },
  // Not part of the computer: hard puzzles for who wants more.
  { id: 'extra', extra: true, cover: 'lights', name: 'Challenges', full: 'The challenges', about: 'Hard puzzles that you do not have to solve. There are two for every course, and they pay three times as many credits.', icon: line('M10 5h12v7a6 6 0 0 1-12 0zM10 7H5c0 5 2 7 5 7M22 7h5c0 5-2 7-5 7M16 18v5M10 27h12M12 23h8'), chapters: [
    ['CPU', '#e6c23f', 'knock third'], ['Modern chips', '#e39a5c', 'over three'], ['GPU', '#5fb98c', 'apart sorted'], ['RAM', '#4fa8d8', 'trade ones'], ['SSD', '#c58ad6', 'secret once'], ['Motherboard', '#ef8f74', 'lights buzzer'], ['Software', '#6f9fe8', 'oddeven sumup'], ['The whole computer', '#5bc0ba', 'halve eight']] },
];
for (const c of COURSES) c.chapters = c.chapters.map(([title, hue, ids]) => ({ title, hue, course: c, ids: ids.split(' '), levels: ids === 'atoms' ? [] : ids.split(' ').map(id => every[id]) }));
// The eight courses that build the computer.
export const MAIN = COURSES.filter(c => !c.extra);
export const CHAPTERS = COURSES.flatMap(c => c.chapters);
export const STEPS = CHAPTERS.flatMap(h => h.levels.map(z => Object.assign(z, { hue: h.hue, color: pale(h.hue), chapter: h, course: h.course })));
export const step = Object.fromEntries(STEPS.map(z => [z.id, z])), courseById = Object.fromEntries(COURSES.map(c => [c.id, c]));
export const stepsOf = c => STEPS.filter(z => z.course === c);
// The levels that count. The practice levels have no number, and a course is finished without them.
const real = c => stepsOf(c).filter(z => !z.warm);
// The number of a level in its own course. The first course begins with the atoms.
export const numberOf = z => real(z.course).indexOf(z) + (z.course.id === 'cpu' ? 2 : 1), sizeOf = c => real(c).length + (c.id === 'cpu' ? 1 : 0);
// Levels that were taken out. Their old results are cleaned from the save.
export const GONE = ['neck', 'high', 'strong', 'keep', 'near', 'share', 'race', 'brain', 'dram', 'flash', 'volt', 'moore', 'map'];
