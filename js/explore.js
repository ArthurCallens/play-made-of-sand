// The whole CPU: a map of a real core, and every part of it can be opened, down to the atoms.
import { BoardScene } from './board.js';
import { MapScene } from './making.js';
import { CoreScene } from './core.js';
import { KINDS, PLACE, PROGRAM, START, story } from './work.js';
import { FloorScene } from './drawing.js';
import { FetScene } from './inside.js';
import { CrystalScene } from './atoms.js';
import { BLOCKS, SPARE_CPU, flows, gates, levelById } from './logic.js';
import { LOGIC } from './designs.js';
import { INFO } from './guide.js';
import { SPARE, byId } from './puzzles.js';
import { sound } from './sound.js';

export const TOUR = { id: 'tour', kind: 'tour', name: 'Your whole CPU', best: 0, words: {
  story: '<p>This is a map of one core of a processor, as you find it in a laptop or a phone. You have built a small version of every part on it.</p><p>First you can <b>see it work</b>. A small piece of a game runs through the core, step by step, and you see which wires it uses. After that, you can compare all kinds of orders.</p><p>You can also look inside everything. Tap a part, and you see the blocks it is made of. Tap a block, and you see its circuit, while it is working. Go on like that, and you get to a gate, to one transistor, and to the atoms that you placed in the first level.</p><p>When a block is one of yours, you see your own design.</p>', hints: [], learn: 'You went from a whole processor down to single atoms, and you know what every step in between does. Very few people have ever seen all of it. A real core has many more copies of these parts, and its numbers have 64 bits, but no part of it works by magic.' } };

// The parts on the map. Where they stand is in work.js. in: the blocks inside.
const CORE = [
  { id: 'l2', name: 'Second cache', color: '#d8a02f', in: ['ram', 'hit'], what: 'A larger and slower cache. The core looks here when a number is not in one of the two small caches.', real: 'A real one holds one or more million bytes, and it is often the largest part of the core.' },
  { id: 'icache', name: 'Cache for orders', color: '#2fa98f', in: ['store', 'hit'], what: 'It keeps the lines of the program that are needed now, so the core does not have to wait for the memory.', real: 'A real one holds some ten thousand orders.' },
  { id: 'fetch', name: 'Fetch and guess', color: '#4d82ec', in: ['pc', 'guess'], what: 'It knows which line comes next. When there is a jump, it guesses where the program goes.', real: 'A real one guesses right about 95 times out of 100, or even more often.' },
  { id: 'decode', name: 'Decode', color: '#8a63d8', in: ['decode', 'more'], what: 'It reads the bits of an order, and switches on the parts that have to work.', real: 'A real one reads 4 to 10 orders at every tick.' },
  { id: 'plan', name: 'Planner', color: '#d0567e', in: ['duet', 'box'], what: 'It looks which orders can start already, and which ones have to wait for the answer of another order.', real: 'In a real one, hundreds of orders are waiting at the same time.' },
  { id: 'regs', name: 'Registers', color: '#c0392b', in: ['regs', 'reg'], what: 'These are the numbers that the core is working with right now.', real: 'A real core has a few hundred of them, with 64 bits each.' },
  { id: 'calc', name: 'Calculate', color: '#d9772b', in: ['alu', 'zero', 'plus'], what: 'Here the sums are made. All the other parts only exist to keep this one busy.', real: 'A real core has 4 to 8 of these next to each other.' },
  { id: 'load', name: 'Load and store', color: '#3f7fa6', in: ['more', 'plus', 'pick'], what: 'It works out an address, and it brings numbers from the memory or takes them there.', real: 'A real one can do 3 to 5 of these trips at every tick.' },
  { id: 'dcache', name: 'Cache for numbers', color: '#2fa98f', in: ['ram', 'hit'], what: 'It keeps the numbers that were used last, together with labels that say where they came from.', real: 'A real one answers in about 4 ticks. The large memory would take a few hundred.' },
  { id: 'clock', name: 'Clock', color: '#66788a', in: ['blink', 'flip'], what: 'It gives the tick to all parts at the same moment.', real: 'A real core ticks 3 to 6 billion times per second.' },
].map(p => ({ ...p, at: PLACE[p.id] }));
const NAMES = { hit: 'Hit or miss', guess: 'Guess the jump', duet: 'Must it wait?', store: 'Stored program', blink: 'Tick, tock', flip: 'TICK', ram: 'RAM', pc: 'LINE', decode: 'ORDER', cpu: 'Your processor' };
const ABOUT = { hit: 'It remembers labels, and it tells whether a number is in the cache.', guess: 'It remembers the last jumps, and it uses them to guess the next one.', duet: 'It compares registers, to see whether two orders can start together.', store: 'It gives the order that belongs to a line number.', blink: 'A TICK and a NOT in a loop: it changes at every tick.', cpu: 'This is a complete processor, but a small one. It runs a program of eight lines.' };
const INKS = ['#4d82ec', '#d9772b', '#2fa98f', '#8a63d8'], big = n => n.toLocaleString('en-US'), name = id => NAMES[id] || BLOCKS[id]?.name || id;

export function explore(game, z, done) {
  const S = game.save, stage = game.stage, own = { z: byId.nand, d: S.done.nand || SPARE }, design = id => S.done[id]?.chips ? S.done[id] : id === 'cpu' ? SPARE_CPU : LOGIC[id];
  const size = id => { const b = BLOCKS[id]; if (id !== 'cpu' && !b && !levelById[id]) return 0; return id === 'nand' ? 1 : b?.free ? 0 : b?.four ? 4 * size(b.four) : gates(design(id), S.done); }, count = n => `${big(n)} ${n === 1 ? 'gate' : 'gates'}, so ${big(n * 4)} transistors`;
  const trail = document.createElement('div'), list = document.createElement('div'); trail.className = 'trail'; list.className = 'inside-list'; let path = [], note = '';

  // Every kind of place knows its scene, its text, and the places inside it.
  const tiles = (title, text, items, Map = MapScene) => ({ title, text, kids: items.map(i => ({ id: i.id, name: i.name, make: i.make })), scene() { const s = new Map(stage, items.map((i, k) => [i.id, i.name, ...i.at, i.color || INKS[k % 4]]), id => enter(id, s)); s.spot = id => { const p = s.parts.find(q => q.id === id); return p && [p.m.position.x, 0.3, p.m.position.z]; }; return s; } });
  const row = (ids, make) => ids.map((id, i) => ({ id: `${id}#${i}`, name: make ? make(i) : name(id), make: () => place(id), at: ids.length === 4 ? [2.5 * i, 2.5, 2.5, 5] : ids.length === 3 ? [0, i * 10 / 3, 10, 10 / 3] : [5 * i, 1.5, 5, 7] }));
  const part = p => tiles(p.name, `<b>${p.what}</b> ${p.real} Here are the blocks inside that you built.`, row(p.in));
  const core = () => tiles('CPU core', '<b>This is one core of a processor.</b> The wires show how the parts are connected. See it work first, or tap a part to go inside.', CORE.map(p => ({ ...p, make: () => part(p) })), CoreScene);
  // The core at work: an example program step by step, and then every kind of order at once.
  let tab = 'run', at = 0, clock = 0, watched = false; const all = story(), box = document.createElement('div'); box.className = 'work'; box.hidden = true;
  const work = () => ({ ...core(), title: 'At work', work: true });
  const halt = () => { clearInterval(clock); clock = 0; }, last = () => at === all.length - 1;
  function forward() { if (last()) { halt(); return panel(); } at++; sound.pluck(['fetch', 'icache', 'decode', 'plan', 'regs', 'calc', 'load', 'dcache', 'l2'].indexOf(all[at].parts.at(-1))); if (last()) halt(); panel(); }
  function workPanel() {
    if (tab === 'run' && last()) watched = true;
    const k = KINDS.find(q => q.id === tab), q = all[at], regs = tab === 'run' ? q.regs : null, i = KINDS.indexOf(k);
    game.now.light(k ? k.parts : q.parts, k ? k.links.map(id => [id]) : q.links);
    box.innerHTML = `<div class="tabs">${[['run', 'Example'], ...KINDS.map(x => [x.id, x.name])].map(([id, t]) => `<button data-tab="${id}" aria-pressed="${id === tab}">${t}</button>`).join('')}</div>`
      + (k ? '' : `<div class="run"><ol>${PROGRAM.map((o, n) => `<li ${n === q.line ? 'aria-current="step"' : ''}>${o.text}</li>`).join('')}</ol><dl>${[['Score, in place 8', q.score], ['R1 score', regs.R1], ['R2 points', regs.R2], ['R3 coins left', regs.R3], ['R4 always', regs.R4]].map(([t, v], n) => { const old = at ? [all[at - 1].score, ...Object.values(all[at - 1].regs)][n] : [START.score, ...Object.values(START.regs)][n]; return `<div class="${old !== v ? 'new' : ''}"><dt>${t}</dt><dd>${v}</dd></div>`; }).join('')}</dl></div>`);
    game.say(k ? `<b>${k.text}</b> Orders like this: ${k.like}. ${i ? '' : 'The first steps are the same for every order: Fetch, the cache for orders, and Decode. After that, Decode only opens the wires that this order needs.'}` : q.text + (last() ? ' A real core does not wait until one order is finished. It works on hundreds of them at the same time.' : ''));
    if (k) { const next = KINDS[i + 1]; game.go(next ? `Next kind: ${next.name}` : 'Back to the map', true, () => { if (!next) return back(path.length - 2); tab = next.id; sound.tick(); panel(); }); game.alt('Zoom out', () => back(path.length - 2)); }
    else { game.go(last() ? 'Compare all kinds of orders' : 'Next step', true, () => { halt(); if (last()) { tab = 'sum'; sound.tick(); return panel(); } forward(); }); game.alt(last() ? 'Again' : clock ? 'Pause' : 'Play', () => { if (last()) { at = 0; return panel(); } if (clock) halt(); else clock = setInterval(() => { if (!box.isConnected || !game.now?.light || document.querySelector('#play').hidden || !here().work || !document.querySelector('#cover').hidden) return halt(); if (!document.hidden) forward(); }, 2600); panel(); }); }
  }
  box.onclick = e => { const b = e.target.closest('[data-tab]'); if (!b || game.locked) return; halt(); tab = b.dataset.tab; sound.tick(); panel(); };
  function place(id) {
    const b = BLOCKS[id]; if (id === 'nand') return gate(); if (b?.free) return null;
    if (b?.four) return tiles(b.name, `<b>${INFO[id].what}</b> It works with four bits, so it is made of four copies of the same part. It has ${count(size(id))}.`, row(Array(4).fill(b.four), i => `Bit ${8 >> i}`));
    return board(id);
  }
  function board(id) {
    const lv = levelById[id], d = design(id), mine = !!S.done[id]?.chips, inside = [...new Set(d.chips.filter(Boolean))].filter(b => !BLOCKS[b].free);
    return { title: name(id), text: `<b>${ABOUT[id] || INFO[id]?.what || ''}</b> ${mine ? 'This is your own design, while it works.' : 'You have not built this one yet, so this is my design.'} It has ${count(gates(d, S.done))}. The bright wires carry a 1.`, kids: inside.map(b => ({ id: b, name: name(b), make: () => place(b) })), scene() {
      let from = null, at = 0, wait = 0, v = {}; const s = new BoardScene(stage, lv, { own, on: { start: p => { from = p; }, move: p => { from = null; }, end: () => { const c = from && s.cellAt(from); from = null; if (c?.block) BLOCKS[c.block].free ? say('This block takes no gates in the game, so there is nothing to open.') : enter(c.block, s, [c.x, 0.3, c.z]); } } });
      s.sync(d); const next = () => { const c = lv.cases[at]; if (!at) v = {}; v = s.state(c.now, flows(lv) ? v : {}).v; at = (at + 1) % lv.cases.length; }, tick = s.tick.bind(s); next(); s.tick = (dt, t) => { wait += dt; if (wait > 1.1) { wait = 0; next(); } tick(dt, t); };
      s.spot = b => { const c = s.cells.find(q => q.block === b); return c && [c.x, 0.3, c.z]; }; return s; } };
  }
  const gate = () => ({ title: 'NAND', text: `<b>This is one gate, and it is ${S.done.nand ? 'the drawing that you made' : 'my drawing, because you have not made one yet'}.</b> It has four transistors: two pink ones at the plus side, and two blue ones at the minus side. Everything on the map is made of this.`, kids: [{ id: 'fet', name: 'One transistor', make: transistor }], scene() { const s = new FloorScene(stage, own.z); s.d = own.d; let k = 0, wait = 0; const cases = [[0, 0], [1, 0], [1, 1], [0, 1]], set = () => s.set({ A: cases[k][0], B: cases[k][1], flip: 0 }), tick = s.tick.bind(s); set(); s.tick = (dt, t) => { wait += dt; if (wait > 1.6) { wait = 0; k = (k + 1) % 4; set(); } tick(dt, t); }; return s; } });
  const transistor = () => ({ title: 'Transistor', text: '<b>This is one of the four transistors, cut open.</b> The charge on the gate pulls electrons to the top of the silicon, and then current can pass. A chip in a phone has billions of these.', kids: [{ id: 'atoms', name: 'The atoms', make: atoms }], scene() { const s = new FetScene(stage, { circuit: false }); s.set({ on: 1, flow: 1, L: 1, W: 1 }); return s; } });
  const atoms = () => ({ title: 'Atoms', text: '<b>And this is the silicon itself.</b> The atoms with an extra electron are the ones that you placed in the first level. This is as deep as it goes.', kids: [], scene() { const c = new CrystalScene(stage); c.sync(S.design); return c; } });

  const here = () => path.at(-1), say = t => { note = t; panel(); };
  function show(way) {
    note = ''; halt(); const s = here().scene(); if (game.now?.root) stage.drop(game.now); game.now = s; stage.show(s); game.board = s; const v = s.view, k = way > 0 ? 1.9 : way < 0 ? 0.35 : 1;
    if (way) stage.view({ ...v, size: v.size.map(x => x * k) }, true); stage.view(v, !way); panel();
  }
  async function enter(id, from, spot) {
    if (game.locked) return; const kid = here().kids.find(k => k.id === id); if (!kid) return; const next = kid.make(); if (!next) return say('This block takes no gates in the game, so there is nothing to open.');
    const s = game.now, p = spot || s.spot?.(id); sound.whoosh(); if (p) { game.lock(true); s.rise?.(id); stage.view({ ...s.view, at: p, size: [2.2, 2.2] }); await game.run(0.45, () => {}); game.lock(false); if (game.now !== s) return; }
    path.push(next); show(1);
  }
  const back = n => { if (game.locked || n < 0 || n >= path.length - 1) return; sound.whoosh(); path = path.slice(0, n + 1); show(-1); };
  function panel() {
    const h = here(); trail.innerHTML = path.map((p, i) => `<button data-i="${i}" ${i === path.length - 1 ? 'aria-current="true"' : ''}>${p.title}</button>`).join('<i>›</i>'); trail.scrollLeft = 9999;
    box.hidden = !h.work; if (h.work) { list.hidden = true; workPanel(); return game.fit(); }
    list.innerHTML = h.kids.map(k => `<button data-id="${k.id}">${k.name}</button>`).join('') + (path.length === 1 ? '<button data-id="cpu" class="own">Your own processor</button>' : ''); list.hidden = !h.kids.length;
    game.say(note ? `<b>${note}</b>` : watched && path.length === 1 && !S.done.tour ? '<b>You have seen the core at work. Now go all the way down, to the atoms that it is made of.</b> You can also tap a part to go inside.' : h.text); const kid = h.kids.reduce((a, b) => (size(b.id.split('#')[0]) > size(a?.id.split('#')[0]) ? b : a), h.kids[0]);
    if (!kid) game.go(S.done.tour ? 'Back to the whole CPU' : 'Finish', true, () => (S.done.tour ? back(0) : done())); else if (path.length === 1 && !watched) game.go('See it work', true, start); else game.go(path.length === 1 ? 'Go down to the atoms' : 'Go deeper', true, () => enter(path.length === 1 ? 'calc' : kid.id));
    path.length > 1 ? game.alt('Zoom out', () => back(path.length - 2)) : watched ? game.alt('See it work', start) : game.alt('Way down', () => enter('calc')); game.fit();
  }
  function start() { if (game.locked) return; sound.whoosh(); tab = 'run'; at = 0; path.push(work()); show(0); }
  trail.onclick = e => { const b = e.target.closest('button'); if (b) back(+b.dataset.i); };
  list.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; if (b.dataset.id === 'cpu') { sound.whoosh(); path.push(board('cpu')); return show(1); } enter(b.dataset.id); };
  // Pinching inwards, or scrolling back, goes one step up.
  let pinch = 0; stage.onZoom = v => { pinch = Math.min(0, pinch + v); if (pinch < -0.9) { pinch = 0; back(path.length - 2); } };
  path = [core()]; game.body(trail, box, list); game.scene(null); show(0); game.probe = () => ({ path: path.map(p => p.title), kids: here().kids.map(k => k.id), count: size('cpu'), tab, at, steps: all.length });
}
export const tourStill = stage => new CoreScene(stage, CORE.map(p => [p.id, p.name, ...p.at, p.color]));
