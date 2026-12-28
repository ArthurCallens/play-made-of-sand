// The whole computer at work: a map with all parts, and a few things you do every day, step by step.
import { CoreScene } from './core.js';
import { LINKS, PLACE, STORIES } from './machine.js';
import { RAMCHIP, SSDCHIP } from './chips.js';
import { BOARDMAP, GPUCHIP, PHONECHIP } from './boards.js';
import { CODING, STARTING } from './journey.js';
import { sound } from './sound.js';

export const WHOLE = { id: 'whole', kind: 'whole', name: 'The whole computer at work', best: 0, words: {
  story: '<p>You have seen the parts of a computer one by one. Here they are all together: the keyboard, the processor, the memory, the storage, the graphics chip and the screen.</p><p>Now you follow four things that you do every day. You <b>switch it on</b>, you <b>open an app</b>, you let <b>two apps</b> run at the same time, and you <b>save a file</b>. At every step, you see which wires are used and what is on them.</p><p>Under many steps there is a button with a level. That is where you build this part yourself. And when you tap a part on the map, you read what it does.</p>', hints: [], learn: 'You followed a press of a key all the way to a picture on the screen. Every step was made of things that you can build yourself: gates, memory, a clock and wires. There is nothing else inside a computer.' } };

export const RAMWORK = { id: 'ramwork', kind: 'whole', name: 'The whole memory at work', best: 0, words: {
  story: '<p>You have built every part of a memory. Now you see all of them together, and you follow what happens inside.</p><p>First the processor asks for <b>one number</b>. Then it asks for the one <b>next to it</b>, and that goes much faster. After that, it <b>writes</b> a number. And at the end you see what the memory does when <b>nobody asks</b> for anything.</p><p>Look at the clock in the panel. It shows how long everything takes, in billionths of a second. The times are about those of a real memory.</p>', hints: [], learn: 'Now you know why a program is fast when it uses numbers that lie next to each other, and slow when it jumps from one place to another. Good programmers think of this every day.' } };
export const SSDWORK = { id: 'ssdwork', kind: 'whole', name: 'The whole SSD at work', best: 0, words: {
  story: '<p>An SSD is a small computer of its own. It has a processor, a memory, a list, and a row of flash chips.</p><p>First you <b>save</b> a photo. Then you see how <b>a line of code</b> gets into the cells. After that you <b>open</b> the photo again, and you <b>change</b> it. At the end you see how the SSD <b>cleans up</b> after you.</p><p>Look at the clock in the panel. It counts in millionths of a second, so this is about a thousand times slower than the RAM.</p>', hints: [], learn: 'An SSD hides a lot from you: broken blocks, wrong bits, wear and garbage. Your computer only sees a neat row of pages that always work.' } };

export const STARTWORK = { id: 'startwork', kind: 'whole', name: 'From the button to the start screen', best: 0, words: {
  story: '<p>The operating system is a program. Its code is stored on the SSD, like all your other files. But a program can only run when it is in the RAM, and the RAM is empty when you switch on the computer. So who puts it there?</p><p>Another program does, and that one is in a <b>small chip on the motherboard</b>. You follow both of them, step by step.</p><p>Look at the left panel. It always says <b>whose code</b> the processor is following, and where that code is.</p>', hints: [], learn: 'So it is both, one after the other. First the start-up program in the ROM runs for a few seconds. It copies the first piece of the operating system from the SSD to the RAM, and jumps to it. After that, everything is done by the code of the operating system. In the next levels you write such programs yourself.' } };
export const CODEWORK = { id: 'codework', kind: 'whole', name: 'The journey of your code', best: 0, words: {
  story: '<p>You write one line of code: <b>ADD 3</b>. Now you follow it all the way, and nothing is left out.</p><p>First you <b>type</b> it, and it is only in the RAM. Then you <b>save</b> it on the SSD. A compiler <b>translates</b> it into orders. And at last the processor <b>runs</b> it.</p><p>At every step, look at the left panel. The processor is always following somebody’s code: that of an app, of the compiler, or of the operating system.</p>', hints: [], learn: 'The same thing comes back every time. An app asks, the operating system decides, its driver talks to the SSD, and the bits move. One riddle is left: who translated the first compiler? People did that by hand, bit by bit. With that small one, they could translate a better one.' } };
export const BOARDWORK = { id: 'boardwork', kind: 'whole', name: 'The whole motherboard at work', best: 0, words: {
  story: '<p>A motherboard does not calculate anything itself. It brings power, ticks and messages to all the parts. And without it, none of them would ever find each other.</p><p>You <b>switch on</b> the computer, you <b>plug in</b> a USB stick, you open <b>a photo</b>, and you let the processor <b>work hard</b>.</p><p>Look at the clock in the panel. Some of these things take seconds, and others only millionths of a second.</p>', hints: [], learn: 'Now you know what all those copper lines on the green board are for. They bring power, ticks and messages, and there are thousands of them, in many layers on top of each other.' } };
export const PHONEWORK = { id: 'phonework', kind: 'whole', name: 'A whole phone chip at work', best: 0, words: {
  story: '<p>In a phone, there is no room for a processor, a graphics card and a modem next to each other. So they are all together on <b>one piece of silicon</b>, about as large as a fingernail.</p><p>First the phone is <b>in your pocket</b>. Then you <b>take a photo</b>, and after that you <b>play a game</b>.</p><p>Look at the power in the panel. A modern chip is not only made to be fast. Above all, it is made to sleep as much as possible.</p>', hints: [], learn: 'This is called a system on a chip. It has large and small cores, and many parts that can do only one thing, but very well. Laptops work more and more like this too.' } };
export const GPUWORK = { id: 'gpuwork', kind: 'whole', name: 'The whole graphics chip at work', best: 0, words: {
  story: '<p>You have built the parts of a graphics chip. Now you follow a picture on its way through all of them.</p><p>First you draw <b>one triangle</b>. Then you see where the color of <b>a brick wall</b> comes from, and how the picture gets <b>to the screen</b>. At the end, the same chip <b>thinks</b> for an AI.</p><p>Look at the numbers in the panel. A graphics chip is not fast because it hurries, but because it does so many things at once.</p>', hints: [], learn: 'A processor does a few difficult things after each other. A graphics chip does thousands of simple things at the same time. A computer needs both of them.' } };

// The parts. course: where the player learns more about it.
export const PARTS = [
  { id: 'keys', name: 'Keyboard', color: '#66788a', level: 'keys', what: 'Every key is a switch, and a small chip turns it into a number. A mouse and a touch screen work in a similar way.' },
  { id: 'rom', name: 'Start-up ROM', color: '#c26a10', level: 'boot', what: 'It holds the very first program, and it remembers it without power.' },
  { id: 'screen', name: 'Screen', color: '#3f7fa6', what: 'It has millions of pixels. Each pixel is three tiny lamps: red, green and blue. Three numbers say how bright they are.' },
  { id: 'hub', name: 'Traffic controller', color: '#8a63d8', course: 'board', what: 'It connects the slower parts to the processor, and it copies data to the RAM by itself. In many computers, it is inside the processor chip or in the chipset on the motherboard.' },
  { id: 'cpu', name: 'Processor', color: '#d9772b', level: 'tour', what: 'It does the orders of all programs, also those of the operating system. It is very fast, but it does only one thing at a time in each core.' },
  { id: 'gpu', name: 'Graphics chip', color: '#d0567e', course: 'gpu', what: 'It has thousands of small calculators, and they all do the same thing at the same time. That is just what you need for pictures.' },
  { id: 'ssd', name: 'Storage', color: '#5a4a9c', course: 'ssd', what: 'The SSD keeps all your apps and files, also without power. It is much slower than the RAM, so nothing runs from it directly.' },
  { id: 'ram', name: 'RAM', color: '#1f7f78', course: 'ram', what: 'Everything that you are using now is in here: the operating system, the open apps and their numbers. Without power it forgets everything.' },
  { id: 'power', name: 'Power', color: '#94602f', level: 'power', what: 'It turns the electricity from the wall or the battery into about 1 volt for the chips, and it keeps that very steady.' },
];
// Every map: its parts and their places, the wires, the stories, and what the two small panels under it say.
const PC = { now: ['The processor follows', 'In the RAM'], code: who => (who === 'Nothing yet' ? '' : who === 'Start-up program' ? 'from the ROM chip' : 'from the SSD, now in the RAM'), parts: PARTS, PLACE, LINKS };
const MAPS = { whole: { ...PC, STORIES }, startwork: { ...PC, STORIES: STARTING }, codework: { ...PC, STORIES: CODING }, ramwork: RAMCHIP, ssdwork: SSDCHIP, boardwork: BOARDMAP, phonework: PHONECHIP, gpuwork: GPUCHIP };
const scene = (stage, M, tap) => new CoreScene(stage, M.parts.map(p => [p.id, p.name, ...M.PLACE[p.id], p.color]), tap, M.LINKS);
export const wholeStill = (stage, id) => scene(stage, MAPS[id]);
// The map of the computer, for the levels in driving.js.
export const computer = stage => Object.assign(scene(stage, PC), { ends: Object.fromEntries(Object.entries(LINKS).map(([k, l]) => [k, [l.from, l.to]])) });

// open: a function that starts another level or goes to a course.
export function wholeLevel(game, z, open, done) {
  const M = MAPS[z.id], { STORIES, LINKS } = M;
  let tab = 0, at = 0, part = null, clock = 0; const seen = new Set(), box = document.createElement('div'); box.className = 'work';
  const s = scene(game.stage, M, id => { if (game.locked) return; halt(); part = part === id ? null : id; sound.tick(); panel(); });
  const halt = () => { clearInterval(clock); clock = 0; }, steps = () => STORIES[tab].steps, last = () => at === steps().length - 1;
  const forward = () => { if (!last()) { at++; sound.pluck(at % 9); } if (last()) halt(); panel(); };
  const go = i => { halt(); tab = i; at = 0; part = null; sound.tick(); panel(); };
  function panel() {
    const T = STORIES[tab], q = steps()[at], p = part && M.parts.find(x => x.id === part), old = at ? steps()[at - 1] : null, made = p ? (p.level && ['level', p.level]) || (p.course && ['course', p.course]) : q.made && ['level', q.made];
    if (last()) seen.add(T.id);
    s.light(p ? [p.id] : q.parts, p ? Object.keys(LINKS).filter(k => LINKS[k].from === p.id || LINKS[k].to === p.id).map(k => [k]) : q.links);
    box.innerHTML = `<div class="tabs">${STORIES.map((x, i) => `<button data-tab="${i}" aria-pressed="${i === tab}">${x.name}</button>`).join('')}</div>`
      + `<div class="now"><p class="${old && old.who !== q.who ? 'new' : ''}"><small>${M.now[0]}</small><b>${q.who}</b>${M.code?.(q.who) ? `<small class="from">${M.code(q.who)}</small>` : ''}</p><p class="${old && old.ram !== q.ram ? 'new' : ''}"><small>${M.now[1]}</small><b>${q.ram}</b></p></div>`
      + `<div class="made">${made ? `<button data-${made[0]}="${made[1]}">${made[0] === 'course' ? 'More about this' : p ? 'See more' : 'You build this in'}: <b>${open.name(...made)}</b></button>` : ''}<small>${p ? '' : `Step ${at + 1} of ${steps().length}`}</small></div>`;
    game.say(p ? `<b>${p.name}.</b> ${p.what}` : q.text);
    if (p) { game.go('Back to the story', true, () => { part = null; sound.tick(); panel(); }); game.alt(''); return game.fit(); }
    const next = STORIES.findIndex(x => !seen.has(x.id));
    game.go(!last() ? 'Next step' : next < 0 ? 'Finish' : `Next: ${STORIES[next].name}`, true, () => { halt(); if (!last()) return forward(); next < 0 ? done() : go(next); });
    game.alt(last() ? 'Again' : clock ? 'Pause' : 'Play', () => { if (last()) { at = 0; return panel(); } if (clock) halt(); else clock = setInterval(() => { if (!box.isConnected || game.now !== s || document.querySelector('#play').hidden || !document.querySelector('#cover').hidden) return halt(); if (!document.hidden) forward(); }, 4200); panel(); });
    game.fit();
  }
  box.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; if (b.dataset.tab) return go(+b.dataset.tab); halt(); open.go(b.dataset.level ? 'level' : 'course', b.dataset.level || b.dataset.course); };
  game.body(box); game.scene(s); panel(); game.probe = () => ({ tab, at, part, steps: steps().length, seen: [...seen], clock: !!clock });
}
