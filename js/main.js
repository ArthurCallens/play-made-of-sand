// Runs the game: the save, the panel, the results, the parts shelf and the chip.
import { Stage, calm } from './stage.js';
import { NEED, BEST, crystal } from './crystal.js';
import { PUZZLES, SPARE, byId } from './puzzles.js';
import { cellsOf, check, used } from './floor.js';
import { FloorScene } from './drawing.js';
import { ChipScene, fits } from './chip.js';
import { play } from './play.js';
import { wireUp } from './wiring.js';
import { BoardScene } from './board.js';
import { BLOCKS, cost, flows, gates, settle, waste } from './logic.js';
import { LOGIC } from './designs.js';
import { SOLUTIONS } from './solutions.js';
import { CODE, HELLO, TIMES, program } from './program.js';
import { regsProgram } from './regs.js';
import { flowLevel, still as flowStill } from './pipeline.js';
import { shapeLevel, shapeStill } from './shaping.js';
import { powerLevel, powerStill } from './powering.js';
import { wideLevel, wideStill } from './widening.js';
import { treeLevel, treeStill } from './ticking.js';
import { layersLevel, layersStill } from './making.js';
import { explore, tourStill } from './explore.js';
import { computer, wholeLevel, wholeStill } from './whole.js';
import { driveLevel } from './driving.js';
import { BITS, bitsLevel } from './bits.js';
import { COURSES, GONE, MAIN, STEPS, courseById, numberOf, sizeOf, step, stepsOf } from './courses.js';
import { FIGURES, limit } from './figures.js';
import { PAY, PRICE, START, balance, buy, has, tells } from './credits.js';
import { change, nice, specs } from './specs.js';
import { DeskScene } from './pc.js';
import { desk, opening } from './desk.js';
import { keepsake, snake, wayBack } from './finale.js';
import { BENCHES, SLOTS, benchOpen, inSlot, keyOf as slotKey, shopLevel, tableOf } from './workshop.js';
import { first as firstTo, full, isOpen as opened, missing } from './locks.js';
import { fromCode, toCode } from './moving.js';
import { TRACE, trace } from './trace.js';
import { SCHEME, gateSvg } from './symbols.js';
import { Trial, guideHtml, pageHtml, trialHtml } from './guide.js';
import { music, sound, wake, mute } from './sound.js';
import { BACK } from './kit.js';
import { CrystalScene, level as atoms } from './atoms.js';

const $ = id => document.getElementById(id), KEY = 'made-of-sand.v4';
// How each kind of level starts, and the title of its result.
const PLAY = {
  draw: z => play(game, z), logic: z => wireUp(game, z), trace: () => trace(game, traceResults), bits: () => bitsLevel(game, bitsResults), code: z => program(game, z), regs: z => regsProgram(game, z),
  inside: z => z.play(game, () => { game.save.done[z.id] = true; game.store(); sound.stars(2); goOn(); }),
  drive: z => driveLevel(game, z, computer(game.stage), () => plainResults(z, game.save.done[z.id], z.rom ? 'Your computer starts' : 'The number is on the SSD')),
  flow: z => flowLevel(game, () => plainResults(z, true, 'Nobody has to wait')), power: z => powerLevel(game, z, g => plainResults(z, g, 'Every gate has power')), shape: z => shapeLevel(game, z, g => plainResults(z, g, 'It switches, and it does not leak')),
  widen: z => wideLevel(game, z, () => plainResults(z, true, 'You know what is inside')), tree: z => treeLevel(game, z, () => plainResults(z, true, 'They all hear the same tick')), layers: z => layersLevel(game, z, () => plainResults(z, true, 'You printed a chip')), tour: z => explore(game, z, () => plainResults(z, true, 'You have seen the whole CPU')),
  whole: z => wholeLevel(game, z, { name: (kind, id) => (kind === 'course' ? `${courseById[id].name} course` : step[id].name), go: (kind, id) => { sound.press(); if (kind === 'level') return start(step[id]); game.save.course = id; game.store(); home(); } }, () => plainResults(z, true, { ramwork: 'You know how a memory works', ssdwork: 'You know how an SSD works', boardwork: 'You know how a motherboard works', phonework: 'You know how a phone chip works', gpuwork: 'You know how a graphics chip works', startwork: 'You know how a computer starts', codework: 'Your code became electricity' }[z.id] || 'You know how a computer works')),
};
// ---- credits ----
const stateOf = z => { const d = game.save.done[z.id]; if (!d) return 0; const n = z.kind === 'logic' ? gates(d) : count(z, d); return n && n <= z.best ? 2 : 1; }; // Only the player's own design counts here, not the blocks in it.
const isFull = c => full(COURSES, c, game.save), money = () => balance([{ id: 'atoms', state: game.save.atoms ? 1 : 0 }, ...STEPS.map(z => ({ id: z.id, extra: z.course.extra, state: stateOf(z) }))], MAIN.filter(isFull).length, game.save);
const coins = n => `${n} ${n === 1 ? 'credit' : 'credits'}`;
// Does something that changes the save, and tells what it earned and what it did for the player's own computer.
function settled(fn) {
  const S = game.save, had = money(), was = specs(S.done); fn(); game.store(); const got = money() - had, now = specs(S.done), what = change(was, now);
  return (what ? `<p class="gain"><b>Your computer:</b> ${what}.</p>` : !was.built && now.built ? `<p class="gain"><b>Your computer has a processor.</b> It could follow ${nice.speed(now.speed)} orders per second.</p>` : '') + (got > 0 ? `<p class="gain gold"><b>+${coins(got)}.</b> ${money() < 0 ? `You still owe ${-money()}.` : `You have ${money()} now.`}</p>` : '');
}
const purse = () => (money() < 0 ? `You owe ${coins(-money())}` : coins(money()));
// The menu behind every Hint button. show: puts hint 1 or 2 in the panel. solve: puts the solution on the board.
function help(z, show, solve) {
  if (game.locked) return; sound.tick(); const S = game.save, tell2 = tells(z), rows = [[1, 'The first hint', 'A push in the right direction.'], ...(tell2 ? [] : [[2, 'The second hint', 'It tells you how to do it.']]), ...(solve || tell2 ? [[3, 'The solution', tell2 ? 'All lines of the program.' : z.kind === 'draw' ? 'It draws the answer on the silicon for you.' : z.kind === 'logic' ? 'It puts all blocks and wires on the board for you.' : 'It shows the finished answer.']] : [])], m = money();
  sheet(`<h2 id="sheet-title">Do you want some help?</h2><p>${m < 0 ? `You owe <b>${coins(-m)}</b>.` : `You have <b>${coins(m)}</b>.`} ${S.done[z.id] || has(S, z.id, 3) ? `A new level gives you ${PAY.done} more.` : `This level gives you ${z.course?.extra ? PAY.extra : PAY.done} more when you solve it.`}</p><div class="shop">${rows.map(([k, t, text]) => { const own = has(S, z.id, k); return `<button data-do="take" data-id="${k}" ${own || k === 3 || m >= PRICE[k] ? '' : 'disabled'}><b>${t}</b><span>${text}</span><i>${own ? 'Yours' : coins(PRICE[k])}</i></button>`; }).join('')}</div>${solve || tell2 ? `<p class="small">${S.done[z.id] ? '' : 'If you take the solution before you solved the level, the level does not give you any credits. '}You only pay once, so you can look at your help again for free.</p>` : ''}${(solve || tell2) && m < PRICE[3] && !has(S, z.id, 3) ? '<p class="small">You do not have enough credits for the solution, but you can still take it when you are stuck. You then owe the rest, and the next credits that you earn pay it back.</p>' : ''}<div class="row"><button class="main" data-do="no">Try it myself</button></div>`,
    { no: closeSheet, take: id => { const k = +id; if (!has(S, z.id, k)) { buy(S, z.id, k, stateOf(z)); game.store(); sound.pluck(8); } closeSheet(); k === 3 && !tell2 ? solve() : show(k === 3 ? 2 : k); } });
}
// How many levels of a chapter or a course are done.
// Practice levels are extra: they do not count here.
const progress = h => [h.levels.filter(z => !z.warm && game.save.done[z.id]).length + (h.ids[0] === 'atoms' && game.save.atoms ? 1 : 0), h.levels.filter(z => !z.warm).length + (h.ids[0] === 'atoms' ? 1 : 0)];
const finishedIn = c => c.chapters.reduce((n, h) => n + progress(h)[0], 0);
const clone = x => JSON.parse(JSON.stringify(x));
// ---- save ----
// done: the drawing with the fewest pieces per puzzle. drafts: what is on the floor now.
const blank = () => ({ v: 4, design: { n: [], p: [] }, atoms: false, done: {}, drafts: {}, seen: {}, last: null, course: 'cpu', muted: false, music: true, help: {} });
const drawn = (z, d) => typeof d?.floor === 'string' && typeof d.gate === 'string' && d.floor.length === cellsOf(z) && d.gate.length === cellsOf(z);
// Older versions let you paint a tile twice, and had some levels that are gone now.
function tidy(s) {
  for (const k in LOGIC) if (s.done[k] && !(Array.isArray(s.done[k].chips) && s.done[k].wires)) delete s.done[k];
  for (const k of GONE) { delete s.done[k]; delete s.drafts[k]; if (s.last === k) s.last = null; }
  for (const set of [s.drafts, s.done]) for (const z of PUZZLES) if (set[z.id]?.floor) set[z.id] = { ...set[z.id], floor: set[z.id].floor.toLowerCase() };
  // For a short time, two levels were both called 'wide', and finishing the second one wrote over the drawing of the first.
  if (s.done.wide && !s.done.wide.floor) { s.done.widen = true; delete s.done.wide; if (drawn(step.wide, s.drafts.wide) && check(step.wide, s.drafts.wide).ok) s.done.wide = clone(s.drafts.wide); }
  // A drawing that is damaged must never keep the game from starting.
  for (const set of [s.drafts, s.done]) for (const z of PUZZLES) if (set[z.id] && !drawn(z, set[z.id])) delete set[z.id];
  for (const z of PUZZLES) if (s.done[z.id] && !check(z, s.done[z.id]).ok) { s.drafts[z.id] ||= s.done[z.id]; delete s.done[z.id]; } return s;
}
function read() {
  let s = null, old = null; const get = k => JSON.parse(localStorage.getItem(k)); try { s = get(KEY); old = get('made-of-sand.v3') || get('made-of-sand.v2'); } catch { /* storage is off */ }
  s ||= window.claude?.hot?.data; const b = blank();
  if (s?.v === 4 && s.design) return tidy({ ...b, ...s });
  // The crystals from the versions before still fit, so nobody has to place those atoms again.
  if (old?.design) { for (const k of ['n', 'p']) b.design[k] = old.design[k] || []; b.muted = !!old.muted; b.atoms = ['n', 'p'].every(k => crystal(k, b.design[k]).active >= NEED[k]); }
  return b;
}

// The website shows the end of the game with #the-end behind its address. It uses my own answers, and it keeps nothing, so the player's progress is safe.
const DEMO = location.hash === '#the-end';
const finishedSave = () => ({ ...blank(), atoms: true, intro: true, ended: true, design: {"n": [0, 3, 5, 14, 16, 18, 20, 29, 31, 34], "p": [0, 2, 4, 6, 14, 16, 19, 28, 30, 32, 34]}, done: { ...Object.fromEntries(STEPS.map(z => [z.id, true])), ...clone(SOLUTIONS), ...clone(LOGIC), power: ['++++++.', '+GGGGG-', '+------', '+GGGGG-', '++++++-', '.GGGGG-', '-------'] }, seen: Object.fromEntries(STEPS.map(z => [z.id, 1])) });
addEventListener('hashchange', () => location.reload());

const stage = new Stage($('view'), $('tags'));
const game = window.game = {
  stage, save: DEMO ? finishedSave() : read(), draft: null, now: null, locked: false, jobs: [],

  store() { if (DEMO) return; try { localStorage.setItem(KEY, JSON.stringify(this.save)); } catch { /* storage is off */ } },
  scene(s) { stage.drop(this.now); this.jobs = []; this.lock(false); this.now = s; if (!s) return; if (this.draft) s.sync(this.draft); stage.show(s); if (s.view) stage.view(s.view, !this.shown); this.shown = true; },
  // Only the crystals use this: a drawing keeps its own state.
  change(fn) { const d = clone(this.draft); fn(d); this.draft = d; this.now?.sync(d); Object.assign(this.save.design, { n: d.n, p: d.p }); this.store(); },

  // ---- panel pieces ----
  // Within a level, the text box does not shrink for one line less. Otherwise the picture would jump all the time.
  say(html) { const s = $('say'); if (this.sayIn !== this.now || this.sayW !== innerWidth) { this.sayIn = this.now; this.sayW = innerWidth; s.style.minHeight = ''; } if (s.innerHTML !== html) s.innerHTML = html; const was = parseFloat(s.style.minHeight) || 0; s.style.minHeight = ''; const need = s.offsetHeight; s.style.minHeight = `${was - need > 30 ? need : Math.max(was, need)}px`; this.fit(); },
  fit() { cancelAnimationFrame(this.fitting); this.fitting = requestAnimationFrame(() => stage.refit()); },
  body(...els) { $('body').replaceChildren(...els.filter(Boolean)); this.fit(); },
  go(label, on = true, fn) { const b = $('go'); this.goState = [label, on, fn]; if (this.locked) return; b.hidden = !label; b.textContent = label || ''; b.disabled = !on; b.classList.toggle('ask', on === 'ask'); b.onclick = fn; this.fit(); },
  alt(label, fn) { const b = $('alt'); b.hidden = !label; b.textContent = label || ''; b.onclick = fn || null; this.fit(); },
  tabs(list, now, fn, soft, cls = '') {
    const d = document.createElement('div'); d.className = 'tabs ' + cls;
    d.innerHTML = list.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === now}">${t}</button>`).join('');
    d.onclick = e => { const b = e.target.closest('button'); if (!b || this.locked) return; if (b.getAttribute('aria-pressed') === 'true' && !soft) return; for (const x of d.children) x.setAttribute('aria-pressed', x === b); fn(b.dataset.k); }; return d;
  },

  // ---- timed scenes ----
  run(seconds, fn) { return new Promise(done => this.jobs.push({ t: 0, seconds, fn, done })); },
  each(dt) { this.watch?.(); for (const j of [...this.jobs]) { j.t = this.hurry ? j.seconds : j.t + dt; const k = Math.min(1, j.t / j.seconds); j.fn(k, dt); if (k >= 1) { this.jobs.splice(this.jobs.indexOf(j), 1); j.done(); } } },
  lock(on) {
    if (on === this.locked) return; const b = $('go'); this.locked = on; this.hurry = false; $('play').classList.toggle('busy', on);
    if (on) { b.hidden = false; b.disabled = false; b.textContent = 'Skip'; b.onclick = () => { this.hurry = true; }; $('alt').hidden = true; } else if (this.goState) { this.go(...this.goState); $('alt').hidden = !$('alt').textContent; }
  },
  help, shop, table, guide, page, results(z, d) { results(z, d); }, logicResults(lv, d) { logicResults(lv, d); }, codeResults(p, z) { codeResults(p, z); },
  // The magnifier in the header. Without a function there is nothing to look into.
  look(fn) { $('look').hidden = !fn; $('look').onclick = fn; }, atomsDone() { game.save.atoms = true; game.store(); sound.stars(2); goOn(); },
};
stage.each = dt => game.each(dt);
// On the start screen, about 30 pictures per second are enough. Behind a text the scene stays as smooth as while playing.
stage.lazy = () => !game.jobs.length && !$('home').hidden;
// ---- moving between places ----
// Levels open one after another, see locks.js. The website opens everything at once with #all-levels behind its address, to look around.
const ALL = location.hash === '#all-levels', isOpen = z => ALL || opened(COURSES, z, game.save);
// Next is the open level that is not solved yet. In the challenges there can be more of them, and then it is the one after the last one.
const courseNow = () => courseById[game.save.course] || COURSES[0];
// Practice levels come right before the level they prepare for, unless the player skipped them or already saw that level.
const nextOne = () => {
  const { done, last, seen, skip } = game.save, l = stepsOf(courseNow()), i = l.findIndex(z => z.id === last), todo = z => !z.warm && !done[z.id] && isOpen(z), m = l.slice(Math.max(0, i)).find(todo) || l.find(todo); if (!m || seen[m.id]) return m;
  const end = l.indexOf(m); let k = end; while (k && l[k - 1].warm) k--; return l.slice(k, end).find(z => !done[z.id] && !skip?.[z.id]) || m;
};
const fresh = () => courseNow().id === 'cpu' && !game.save.atoms && !(ALL && game.save.last); // nothing done yet
const nand = () => game.save.done.nand || SPARE, color = z => z.color;
function open(over, title, hue) {
  game.goState = null; game.lock(false); game.look(null); $('read').hidden = true; document.body.classList.remove('chip'); closeSheet();
  $('home').hidden = true; $('play').hidden = false; $('back').hidden = false; enter(); $('where').innerHTML = `<span>${over}</span>${title}`; $('play').scrollTop = 0; stage.spin = 0; stage.color(hue);
}
function placeAtoms() { game.save.course = 'cpu'; open(`CPU · 1 of ${sizeOf(COURSES[0])}`, 'Atoms', BACK.crystal); game.draft = clone(game.save.design); atoms.intro(game); }
// back: the level the player came from to improve this one.
function start(z, back = null) {
  if (!isOpen(z)) return closed(z);
  const S = game.save; S.last = back || z.id; game.back = back; game.toDesk = false; if (!back) S.course = z.course.id; game.store();
  open(z.warm ? `${z.course.name} · practice` : `${z.course.name} · ${numberOf(z)} of ${sizeOf(z.course)}`, z.name, color(z)); game.draft = null;
  PLAY[z.kind](z);
  if (z.words) { $('read').hidden = false; $('read').onclick = () => { if (!game.locked) { sound.tick(); tell(z); } }; if (!S.seen[z.id] && !back) tell(z); }
}
// Tells what comes first, and takes the player there.
function closed(z) {
  const { atoms: a, level, course: c, more } = firstTo(COURSES, z, game.save), to = a ? 'the atoms' : level ? `“${level.name}”` : `the ${c.name} course`; sound.dull();
  sheet(`<h2 id="sheet-title">${z.name} is still closed</h2><p>${a ? 'Every level opens when you have solved the one before it. You begin with the atoms.' : level ? `Every level opens when you have solved the one before it. You are now at ${to}.` : z.course.extra ? `This challenge opens when you have finished ${to}, because you need what you learn there.` : more ? 'This course puts all parts together, so it opens when you have finished all the other courses.' : `This course opens when you have finished ${to}, because it uses the parts that you make there.`}</p><div class="row"><button class="soft" data-do="no">Back</button><button class="main" data-do="go">Go to ${to}</button></div>`,
    { no: closeSheet, go: () => { closeSheet(); if (a) return placeAtoms(); if (level) return start(level); game.save.course = c.id; game.store(); home(); } });
}
const figureOf = z => FIGURES[z.id] || (z.course?.extra ? limit(z) : '');
// The story before a level. The question mark in the header brings it back.
function tell(z) { sheet(`<h2 id="sheet-title">${z.name}</h2>${figureOf(z) ? `<div class="figure" style="--card:${color(z)}">${figureOf(z)}</div>` : ''}${z.warm ? '<p class="warm"><b>This is a short practice level.</b> It prepares you for the next one. You may skip it.</p>' : ''}<div class="story">${z.words.story}</div>${news(z).map(b => `<button class="fix" data-do="page" data-id="${b}"><b>New block: ${BLOCKS[b].name}</b><span>Read what it does, and try it.</span></button>`).join('')}<div class="row">${z.warm && !game.save.done[z.id] ? '<button class="soft" data-do="skip">Skip</button>' : '<button class="soft" data-do="look">Look it up</button>'}<button class="main" data-do="go">Let me try</button></div>`, { look: () => guide(z.use, () => tell(z)), page: id => page(id, () => tell(z)), go: () => { game.save.seen[z.id] = 1; game.store(); closeSheet(); }, skip: () => { (game.save.skip ||= {})[z.id] = 1; game.store(); closeSheet(); goOn(); } }); }
// The blocks that the player has not met in another level yet.
const news = z => (z.kind === 'logic' && !z.free ? z.use.filter(b => !STEPS.some(s => s !== z && s.use?.includes(b) && (game.save.seen[s.id] || game.save.done[s.id]))) : []).slice(0, 3);
// Everything the player can look up. back: what to show when it closes.
function guide(here, back, top = 0) { const shut = () => { closeSheet(); back?.(); }; sheet(`<h2 id="sheet-title">What everything does</h2>${guideHtml(here)}<div class="row"><button class="main" data-do="go">Back</button></div>`, { go: shut, page: id => { const at = $('sheet').scrollTop; page(id, () => guide(here, back, at)); } }); $('sheet').scrollTop = top; }
// The page of one block or drawn part, with buttons to try it.
function page(id, back, here) {
  const b = BLOCKS[id], home = b && step[b.four || id], done = game.save.done, n = b && cost(id, done), t = b && new Trial(id);
  const size = !b ? '' : b.free ? 'It takes no gates on your chip.' : `${done[home?.id] ? `You made it in the level “${home.name}”.` : home ? `You make it in the level “${home.name}”.` : ''} It takes ${big(n)} ${n === 1 ? 'gate' : 'gates'}, so ${big(n * 4)} transistors.`;
  sheet(`${pageHtml(id, size)}<div class="row">${here ? '<button class="soft" data-do="all">See everything</button>' : ''}<button class="main" data-do="go">Back</button></div>`, { go: () => { closeSheet(); back?.(); }, all: () => guide(here, back) });
  if (!t) return; const box = $('try'), draw = () => { box.innerHTML = trialHtml(t); }; draw();
  box.onclick = e => { const k = e.target.closest('[data-in]')?.dataset.in; if (!k) return; e.stopPropagation(); k === 'tick' ? (sound.tick(), t.tick()) : (sound.press(), t.press(+k)); draw(); box.querySelector(`[data-in="${k}"]`).focus({ preventScroll: true }); };
}
function goOn() { if (fresh()) return game.save.intro ? placeAtoms() : opening(game, { open, crystal: () => { const s = new CrystalScene(stage); s.sync({ n: [8, 10, 12, 22, 24], p: [] }); return s; }, first: placeAtoms }); const z = nextOne(); z ? start(z) : home(); }

// A finished level as it looks when it works.
function still(z) {
  const S = game.save, d = S.done[z.id];
  if (z.kind === 'inside') { const s = new z.scene(stage, { circuit: false }); z.id === 'seediode' ? s.set({ v: 0.7 }) : s.set({ on: 1, flow: 1, L: 1, W: 1 }); return s; }
  if (z.kind === 'bits') return still(step.half);
  if (z.kind === 'flow') return flowStill(); if (z.kind === 'shape') return shapeStill(stage, z.id, d); if (z.kind === 'power') return powerStill(d); if (z.kind === 'tree') return treeStill(); if (z.kind === 'widen') return wideStill(stage); if (z.kind === 'layers') return layersStill(stage); if (z.kind === 'tour') return tourStill(stage); if (z.kind === 'whole') return wholeStill(stage, z.id); if (z.kind === 'drive') return wholeStill(stage, 'whole');
  if (z === TIMES) return still(step.big); if (z.kind === 'regs') return still(step.risc);
  if (z.kind === 'code' || z.kind === 'trace') return still(step.cpu);
  if (z.kind === 'logic') { const s = new BoardScene(stage, z, { own: { z: byId.nand, d: nand() } }); s.sync(d || LOGIC[z.id]); let v = {}; const last = z.cases.findLastIndex(c => Object.values(c.want).some(Boolean)); if (flows(z)) for (let i = 0; i < last; i++) v = s.state(z.cases[i].now, v).v; s.state(z.cases[last].now, v); return s; }
  const s = new FloorScene(stage, z); s.d = d; s.set({ A: 0, B: 0, flip: 0, ...z.cases.find(c => c.want.L)?.now }); return s;
}
// The pictures are kept between visits, because making one costs a phone a lot of work.
const PICS = 'made-of-sand.pics', LOOK = 1, keyOf = id => { let h = LOOK; for (const c of JSON.stringify(id === 'atoms' ? game.save.design : [game.save.done[id], game.save.done.nand])) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const pics = (() => { try { return JSON.parse(localStorage.getItem(PICS)) || {}; } catch { return {}; } })(), ready = id => (pics[id]?.key === keyOf(id) ? pics[id].src : null);
async function picture(id) {
  const key = keyOf(id), make = () => { if (id !== 'atoms') return still(step[id]); const s = new CrystalScene(stage); s.sync(game.save.design); return s; };
  const src = await stage.snapshot(make, id === 'atoms' ? BACK.crystal : color(step[id])); pics[id] = { key, src }; return src;
}
// Only the cards in view get a picture, one at a time, with a pause in between for the player.
let painting = false;
async function paintShelf() {
  if (painting) return; painting = true; let made = 0; const shelf = $('shelf');
  while (!$('home').hidden && $('cover').hidden) {
    const box = shelf.getBoundingClientRect(), img = [...shelf.querySelectorAll('img:not([src])')].find(i => { const b = i.parentNode.getBoundingClientRect(); return b.right > box.left - 60 && b.left < box.right + 60 && b.bottom > 0 && b.top < innerHeight + 60; });
    if (!img) break; img.src = await picture(img.dataset.pic); made++; await new Promise(r => setTimeout(r, 90));
  }
  painting = false; if (made) try { localStorage.setItem(PICS, JSON.stringify(pics)); } catch { /* storage is full or off */ }
}
// What a finished level costs: pieces of silicon, or NAND gates.
const count = (z, d) => (z.kind === 'draw' ? check(z, d).used.all : z.kind === 'logic' ? gates(d, game.save.done) : 0);
// A wafer of silicon with one square chip for every level. It fills up as the player goes on.
function wafer(list) {
  const spots = []; for (let r = -8; r <= 8; r++) for (let c = -8; c <= 8; c++) spots.push([c, r]); const w = 6.4;
  const use = spots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, list.length).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return `<circle cx="50" cy="50" r="48" fill="#1c2731"/><path d="M45 98.5h10l-5-5z" fill="var(--paper)"/>${use.map(([c, r], i) => `<rect x="${(50 + c * w - 2.75).toFixed(1)}" y="${(50 + r * w - 2.75).toFixed(1)}" width="5.5" height="5.5" rx=".8" fill="${list[i] || '#455563'}"/>`).join('')}`;
}
const KINDS = { code: 'It runs', drive: 'It runs', regs: 'It runs', inside: 'Watch again', trace: 'Watch again', tour: 'Look again', whole: 'Look again' };
const LOCK = '<svg class="lock" viewBox="0 0 32 32" aria-hidden="true"><path d="M8 14h16v12H8zM11 14v-4a5 5 0 0 1 10 0v4"/></svg>';
const isShut = c => !ALL && !stepsOf(c).some(isOpen) && !(c.id === 'cpu');
// What a course needs before it opens.
const needs = c => (c.extra ? 'Two challenges open with every course that you finish.' : c === MAIN[MAIN.length - 1] ? 'This course opens when you have finished all the other courses.' : `This course opens when you have finished the ${MAIN[0].name} course.`);
let leaving = false; const OWN = !window.claude; // Inside claude.ai the history is not ours.
function enter() { if (OWN && !leaving && !history.state?.level) history.pushState({ level: true }, ''); }
function leave() { if (OWN && !leaving && history.state?.level) { leaving = true; history.back(); } }
function home() {
  const S = game.save, course = courseNow(), levels = stepsOf(course), first = course.id === 'cpu'; game.goState = null; game.lock(false); closeSheet(); $('play').hidden = true; $('home').hidden = false; $('back').hidden = true; leave(); $('where').textContent = ''; document.body.classList.remove('chip');
  $('read').hidden = true; const next = nextOne(), shut = isShut(course), go = !next && !fresh() && MAIN.find(c => !isFull(c) && !isShut(c) && c !== course); game.shown = false; game.draft = null; game.look(null); game.toDesk = false; stage.color(BACK.crystal);
  // The start screen shows the player's own computer, as far as it is finished.
  game.scene(new DeskScene(stage, parts(), { gold: isGold() }));
  $('courses').innerHTML = COURSES.map(c => { const n = finishedIn(c), all = sizeOf(c); const shut = isShut(c); return `<button data-id="${c.id}" class="${shut ? 'shut' : ''}" aria-pressed="${c === course}">${shut ? LOCK : c.icon}<b>${c.name}</b><small>${n === all ? '✓ Done' : shut ? 'Closed' : `${n} of ${all}`}</small></button>`; }).join('');
  $('courses').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.id === course.id) return; wake(); sound.press(); S.course = b.dataset.id; game.store(); home(); };
  $('begin').textContent = fresh() ? (S.intro ? 'Place your first atom' : 'Begin') : next ? `Next: ${next.name}` : go ? `Go to the ${go.name} course` : MAIN.every(isFull) ? 'See your computer' : first ? 'Look inside your CPU' : 'You finished this course'; $('mine').parentNode.hidden = fresh(); $('mine').onclick = () => { wake(); sound.press(); deskView(); }; $('shop').onclick = () => { wake(); sound.press(); shop(); }; $('begin').onclick = () => { wake(); sound.press(); next || fresh() ? goOn() : go ? (S.course = go.id, game.store(), home()) : MAIN.every(isFull) ? deskView() : start(first ? step.tour : levels[0]); };
  const card = (id, name, on, up, hue, small, gold) => on ? `<button data-id="${id}" style="--card:${hue}" class="${gold ? 'top' : ''}"><img alt="" data-pic="${id}"${ready(id) ? ` src="${ready(id)}"` : ''}><b>${name}</b><small>${small}</small></button>` : `<button data-id="${id}" class="${up ? 'next' : id === 'atoms' || isOpen(step[id]) ? 'todo' : 'todo shut'}">${up || id === 'atoms' || isOpen(step[id]) ? '' : LOCK}<b>${name}</b><small>${small}</small></button>`;
  $('shelf').innerHTML = (first ? card('atoms', 'Atoms', S.atoms, fresh(), BACK.crystal, S.atoms ? `${crystal('n', S.design.n).active} electrons` : 'Start here', S.atoms && crystal('n', S.design.n).active === BEST.n) : '')
    + levels.map(z => { const d = S.done[z.id], n = d && count(z, d), up = !fresh() && next === z; return card(z.id, z.name, !!d, up, color(z), d ? (n ? `${n} ${z.kind === 'draw' ? 'pieces' : n === 1 ? 'gate' : 'gates'}` : KINDS[z.kind] || 'Done') : up ? (z.warm ? 'Up next: practice' : 'Up next') : z.warm ? 'Practice' : `Level ${numberOf(z)}`, n && n <= z.best); }).join('');
  $('shelf').onclick = e => { const b = e.target.closest('button'); if (b) { wake(); sound.press(); b.dataset.id === 'atoms' ? placeAtoms() : start(step[b.dataset.id]); } };
  $('chapters').innerHTML = course.chapters.map(h => { const [a, b] = progress(h); return `<button data-id="${h.ids[0]}" class="${a === b ? 'full' : ''}">${h.title}<small>${a === b ? '✓' : `${a} of ${b}`}</small></button>`; }).join('');
  const made = MAIN.reduce((n, c) => n + finishedIn(c), 0), main = STEPS.filter(z => !z.course.extra && !z.warm), all = main.length + 1; $('credits').hidden = fresh(); $('credits').textContent = purse(); $('credits').onclick = () => { sound.tick(); creditsSheet(); }; $('lead').innerHTML = first && !finishedIn(course) ? 'Build your own computer, from the first atom to the program on the screen. You do not need to know anything beforehand.' : course.about + (shut ? ` <b>${needs(course)}</b>` : ''); $('meter').hidden = !made; $('meter').textContent = made === all ? 'You finished every level' : `${made} of ${all} levels done`; $('wafer').innerHTML = wafer([S.atoms && '#d9b34a', ...main.map(z => S.done[z.id] && z.hue)]);
  $('chapters').onclick = e => { const b = e.target.closest('button'); if (b) { sound.tick(); $('shelf').querySelector(`[data-id="${b.dataset.id}"]`).scrollIntoView({ inline: 'start', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); setTimeout(paintShelf, 500); } };
  $('more').innerHTML = '<p>Every level opens when you have solved the one before it. You may skip the practice levels. The other courses open after the CPU course.</p><button class="link" id="guide">Look up a block or word</button>' + (first && S.done.nand ? '<button class="link" id="chip">See your chip</button>' : '') + `<button class="link" id="tune">Turn the music ${S.music ? 'off' : 'on'}</button>` + '<button class="link" id="move">Move to another device</button>' + (made || S.last ? '<button class="link" id="reset">Start over</button><a class="link" href="privacy.html" target="_blank" rel="noopener">Privacy</a>' : '');
  $('guide').onclick = () => { sound.tick(); guide(); }; $('move').onclick = () => { sound.tick(); moveSheet(); };
  $('tune').onclick = () => { wake(); S.music = !S.music; music(S.music); game.store(); $('tune').textContent = `Turn the music ${S.music ? 'off' : 'on'}`; };
  if ($('chip')) $('chip').onclick = () => { sound.press(); chipView(); };
  if ($('reset')) $('reset').onclick = () => sheet(`<h2 id="sheet-title">Start over?</h2><p>This erases everything you have built in all courses. You cannot undo it.</p><div class="row"><button class="soft" data-do="no">Keep them</button><button class="main" data-do="yes">Erase everything</button></div>`, { no: closeSheet, yes: () => { const m = S.muted; game.save = blank(); game.save.muted = m; game.save.music = S.music; game.store(); try { localStorage.removeItem('made-of-sand.v2'); localStorage.removeItem('made-of-sand.v3'); } catch { /* storage is off */ } home(); } });
  game.fit(); $('shelf').scrollLeft = 0; $('shelf').querySelector('.next')?.scrollIntoView({ inline: 'center', block: 'nearest' }); if (next) $('chapters').children[fresh() ? 0 : course.chapters.indexOf(next.chapter)].scrollIntoView({ inline: 'center', block: 'nearest' }); $('home').scrollTop = 0; setTimeout(paintShelf, 60);
}

// ---- the player's own computer ----
const isGold = () => COURSES.every(isFull); // Every level and every challenge.
const parts = () => Object.fromEntries(MAIN.map(c => [c.id, finishedIn(c) / sizeOf(c)]));
function deskView() {
  game.draft = null; game.back = null; game.toDesk = false; game.shown = false;
  desk(game, { gold: isGold(), prize, open: (over, title) => open(over, title, BACK.crystal), parts, home, name: id => step[id].name, start: id => { start(step[id]); if (isOpen(step[id])) game.toDesk = true; }, course: id => { game.save.course = id; game.store(); home(); }, party: () => party(true), ending });
}
// The three things that a player gets for finishing the game.
function prize(k) {
  const view = { open: (over, title) => open(over, title, BACK.crystal), parts, gold: isGold() };
  if (k === 'snake') return snake(game, { ...view, back: deskView }); if (k === 'back') return wayBack(game, { ...view, still: id => still(step[id]), then: () => { deskView(); prize('keep'); } });
  keepsake(game, { sheet, close: closeSheet, gold: view.gold, hues: [game.save.atoms && '#d9b34a', ...STEPS.filter(z => !z.warm).map(z => (game.save.done[z.id] ? z.hue : null))], done: () => { if (game.now?.part && !$('play').hidden) return; deskView(); } });
}
function ending(n) {
  const extra = STEPS.filter(z => z.course.extra), left = extra.filter(z => !game.save.done[z.id]).length;
  sheet(`<h2 id="sheet-title">You built a whole computer</h2><p>You began with one atom in a crystal of sand. You drew a switch, made a gate from it, and turned gates into a processor. Then you gave it a memory, a storage, a screen and an operating system.</p><div class="count"><p>Your processor has <b>${big(n.gates)} gates</b>, so ${big(n.gates * 4)} transistors. It could follow ${nice.speed(n.speed)} orders per second.</p></div><p>A real processor has billions of transistors, but it has no secrets for you anymore. Everything in it is something that you have made yourself.</p>${left ? `<button class="fix" data-do="extra"><b>Try the challenges</b><span>There ${left === 1 ? 'is 1 hard puzzle' : `are ${left} hard puzzles`} left for you.</span></button>` : ''}<button class="fix" data-do="shop"><b>Go to the workshop</b><span>Build your own circuits and programs, without a task.</span></button><div class="row"><button class="soft" data-do="no">Later</button><button class="main" data-do="back">Look back</button></div>`,
    { no: () => { closeSheet(); deskView(); }, back: () => { closeSheet(); prize('back'); }, shop: () => { closeSheet(); shop(); }, extra: () => { closeSheet(); game.save.course = 'extra'; game.store(); home(); } });
}
function creditsSheet() { sheet(`<h2 id="sheet-title">${money() < 0 ? purse() : `You have ${coins(money())}`}</h2><p>You earn credits by playing, and you can spend them on hints and solutions. They never cost real money.</p><table class="orders"><tr><th>You earn</th><th></th></tr>${[['A new level', PAY.done], ['The best answer that I know', `${PAY.best} more`], ['A finished course', `${PAY.course} more`], ['A challenge', PAY.extra]].map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}<tr><th>You pay</th><th></th></tr>${[['The first hint', PRICE[1]], ['The second hint', PRICE[2]], ['The solution', PRICE[3]]].map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table><p class="small">You started with ${START} credits. You can always take the solution of a level where you are stuck, even when you do not have enough. You then earn back what you owe.</p><div class="row"><button class="main" data-do="no">Back</button></div>`, { no: closeSheet }); }

// ---- the workshop ----
function shop() {
  const S = game.save; open('Workshop', 'Build what you like', BACK.crystal); game.draft = null; game.back = null; game.toDesk = false; game.shown = false; const list = document.createElement('div'); list.className = 'benches';
  const paint = () => { list.innerHTML = BENCHES.map(b => `<div><b>${b.name}</b><p>${!ALL && !benchOpen(b.id, S.done) ? `<span>This bench opens when you have solved “${step[b.after].name}”.</span>` : SLOTS.map(k => { const t = inSlot(S, b.id, k); return `<button data-b="${b.id}" data-k="${k}" class="${t === 'Empty' ? '' : 'used'}">${k}<small>${t}</small></button>`; }).join('')}</p></div>`).join(''); };
  list.onclick = e => { const b = e.target.closest('button'); if (b) { sound.press(); bench(b.dataset.b, +b.dataset.k); } }; paint();
  game.say('<b>There is no task here.</b> Build your own circuits and programs with the blocks that you know. New blocks appear here when you have made them in a level. Every bench has three places, and the game keeps what you make.'); game.body(list); game.go('Back to the courses', true, () => { sound.press(); home(); }); game.alt('');
  const s = still(step.cpu); game.scene(s); game.probe = () => null;
}
function bench(id, k) {
  const z = shopLevel(id, k, ALL ? null : game.save.done), S = game.save; open('Workshop', z.name, BACK.crystal); game.back = null; game.draft = null; game.shown = false; const clear = () => sheet(`<h2 id="sheet-title">${z.name}</h2><div class="story">${z.words.story}</div>${inSlot(S, id, k) === 'Empty' ? '' : '<button class="fix" data-do="empty"><b>Empty this place</b><span>This throws away what you made here. You cannot undo it.</span></button>'}<div class="row"><button class="main" data-do="go">Let me build</button></div>`, { go: () => { S.seen[`shop-${id}`] = 1; game.store(); closeSheet(); }, empty: () => { delete S.drafts[slotKey(id, k)]; if (S.places) delete S.places[slotKey(id, k)]; game.store(); closeSheet(); bench(id, k); } });
  z.kind === 'logic' ? wireUp(game, z) : program(game, z); $('read').hidden = false; $('read').onclick = () => { if (!game.locked) { sound.tick(); clear(); } }; if (!S.seen[`shop-${id}`]) clear();
}
function table(lv, d) {
  const t = tableOf(lv, d, settle), cell = x => `<td>${x ? '<b>1</b>' : '0'}</td>`;
  sheet(`<h2 id="sheet-title">What your circuit does</h2>${t ? `<table class="orders truths"><tr>${t.used.map(k => `<th>${k}</th>`).join('')}<th></th>${t.out.map(k => `<th>${k}</th>`).join('')}</tr>${t.rows.map(r => `<tr>${t.used.map(k => cell(r.now[k])).join('')}<td>→</td>${t.out.map(k => cell(r.out[k])).join('')}</tr>`).join('')}</table>` : '<p>Connect at least one button and one lamp first. A circuit with a memory has no table, because its answer also depends on what happened before.</p>'}<div class="row"><button class="main" data-do="no">Back</button></div>`, { no: closeSheet });
}

// ---- moving to another device ----
async function moveSheet() {
  let code = ''; try { code = await toCode(game.save); } catch { /* an old browser cannot pack it */ } if ($('home').hidden) return;
  sheet(`<h2 id="sheet-title">Move to another device</h2><p>Your progress is only on this device. This code holds everything that you made. Copy it, and send it to yourself.</p>${code ? `<textarea id="code" readonly rows="3" aria-label="Your code">${code}</textarea><button class="soft" data-do="copy">Copy the code</button>` : '<p><b>This browser is too old to make a code.</b></p>'}<p>Did you bring a code from another device? Paste it here.</p><textarea id="paste" rows="3" placeholder="SAND1..." aria-label="A code from another device"></textarea><p class="small" id="said" aria-live="polite"></p><div class="row"><button class="soft" data-do="no">Back</button><button class="main" data-do="use">Use this code</button></div>`, { no: closeSheet,
    copy: async () => { const c = $('code'); let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch { c.focus(); c.select(); try { ok = document.execCommand('copy'); } catch { /* not allowed here */ } } if ($('said')) $('said').textContent = ok ? 'The code is copied.' : 'Your browser does not let me copy it. Select the code and copy it yourself.'; },
    use: async () => {
      const s = await fromCode($('paste').value); if (!$('said')) return; if (!s) { $('said').textContent = 'That is not a whole code. Copy all of it, from SAND1 to the end.'; return; }
      let next; try { next = tidy({ ...blank(), ...s }); } catch { $('said').textContent = 'I cannot read this code.'; return; } const n = Object.keys(next.done).filter(id => step[id]).length;
      sheet(`<h2 id="sheet-title">Use this progress?</h2><p>The code holds ${n} finished ${n === 1 ? 'level' : 'levels'}. It takes the place of everything that you made on this device. You cannot undo that.</p><div class="row"><button class="soft" data-do="no">Keep what I have</button><button class="main" data-do="yes">Use the code</button></div>`, { no: closeSheet, yes: () => { game.save = next; game.store(); setMute(!!next.muted); music(next.music); home(); } });
    } });
}

// ---- results ----
let sheetFrom = null;
function sheet(html, acts) { sheetFrom = document.activeElement; $('sheet').innerHTML = html; $('cover').hidden = false; $('sheet').onclick = e => { const b = e.target.closest('[data-do]'); if (b) { sound.press(); acts[b.dataset.do](b.dataset.id); } }; $('sheet').scrollTop = 0; const all = $('sheet').querySelectorAll('button'); all[all.length - 1]?.focus({ preventScroll: true }); }
function closeSheet() { if ($('cover').hidden) return; $('cover').hidden = true; sheetFrom?.focus?.({ preventScroll: true }); }

const big = n => n.toLocaleString('en-US');
// When the last open level of a chapter is done, say so.
function chapterDone(z) {
  if (z.warm) return ''; const c = z.course, [a, b] = progress(z.chapter), after = c.chapters[c.chapters.indexOf(z.chapter) + 1]; if (a !== b) return ''; const whole = isFull(c), other = MAIN.find(x => !isFull(x));
  return `<p class="chapter" style="--card:${z.hue}"><b>${whole ? `${c.full}: course complete` : c.extra ? `${z.chapter.title}: both challenges solved` : `${z.chapter.title}: chapter complete`}</b>${whole && c.extra ? `You solved the hardest puzzles of this game.${isGold() ? ' There is something new in your computer.' : ''}` : whole ? `Its part is ready for your computer. ` + (other ? `${c === MAIN[0] ? 'All the other courses are open now, except the last one' : other === MAIN[MAIN.length - 1] ? 'Now the last course is open' : 'You can choose the next course on the start screen'}. Two challenges have opened too.` : 'You finished all courses, and the last two challenges are open.') : after ? (c.extra ? `The next two are about this: ${after.title}.` : `The next chapter is ${after.title}.`) : ''}</p>`;
}
function party(top) { sound.stars(top ? 3 : 2); if (top && !calm) for (let i = 0; i < 8; i++) setTimeout(() => stage.burst([(Math.random() - 0.5) * 8, 1.5 + Math.random(), (Math.random() - 0.5) * 3.5], ['#f8c437', '#1f86e6', '#ee7599', '#fff'][i % 4], 24, 0.12, 6), i * 160); }
// Where to go after a level: a finished course first puts its part in the computer.
const partReady = z => (z.course.extra ? isGold() : isFull(z.course)) && !game.save.placed?.includes(z.course.id);
// What the player gets to read after a level, and where to go from there.
// z: the level, n: what it costs now, unit: of what, extra: more about the size, figure: a drawing, fix: earlier work that could be better.
function finished(z, { n, unit, extra = '', figure = '', fix = [], last = false, gain = '' }) {
  const top = n <= z.best, from = game.back && step[game.back], next = nextOne(), ready = !from && partReady(z), name = from ? `Go back to ${from.name}` : game.toDesk || ready ? 'See your computer' : last ? 'See your chip' : next ? `Next: ${next.name}` : 'Back to the courses';
  const size = `<b>${z.id === 'cpu' || z.id === 'big' ? 'Your processor' : 'It'} takes ${big(n)} ${unit}${n === 1 ? '' : 's'}.</b> ${n < z.best ? `That is fewer than my best answer, which takes ${big(z.best)}.` : top ? 'I do not know a smaller answer.' : `It can be done with ${big(z.best)}, but you do not have to.`}`;
  sheet(`<h2 id="sheet-title">${n < z.best ? 'You beat my best answer' : top ? 'It works, and it is very small' : 'It works'}</h2>${from ? '' : chapterDone(z)}<p>${z.words.learn}</p>${figure}${gain}<div class="count"><p>${size} ${extra}</p>${from && game.save.done[from.id] ? `<p><b>${from.name}</b> uses this too. It now takes ${big(count(from, game.save.done[from.id]))} gates.</p>` : ''}</div>${fix.map(f => `<button class="fix" data-do="fix" data-id="${f.id}"><b>${f.title}</b><span>${f.text}</span></button>`).join('')}<div class="row">${top ? '' : '<button class="soft" data-do="less">Make it smaller</button>'}<button class="main" data-do="on">${name}</button></div>`,
    { less: closeSheet, fix: id => { closeSheet(); start(step[id], z.id); }, on: () => { closeSheet(); if (from) return start(from); if (game.toDesk || ready) return deskView(); last ? chipView() : goOn(); } });
  party(top);
}
function results(z, d) {
  const S = game.save, had = S.done[z.id], n = used(d).all, last = z.id === 'nand' && !game.back, gain = settled(() => { if (!had || n <= used(had).all) S.done[z.id] = clone(d); });
  finished(z, { n, gain, unit: 'piece', last, extra: z.id === 'nand' ? `On a chip of a fixed size, there is room for ${big(fits(d))} of them.` : '', figure: SCHEME[z.id] ? `<div class="drawn">${SCHEME[z.id]}<p>This is how engineers write down what you drew.</p></div>` : '' });
}
// Earlier work that makes this design larger than it has to be, the biggest win first.
function better(d) {
  const S = game.save, all = waste(d, S.done).slice(0, 2).map(w => ({ id: w.id, title: `Improve your ${BLOCKS[w.id].name} block`, text: `You made it with ${big(w.now)} gates, and it can be done with ${big(w.best)}. It is used ${w.times === 1 ? 'once' : `${big(w.times)} times`} in here, so you would save ${big(w.saves)} ${w.saves === 1 ? 'gate' : 'gates'}.` }));
  const own = S.done.nand && used(S.done.nand).all, g = gates(d, S.done); if (own > byId.nand.best && all.length < 2) all.push({ id: 'nand', title: 'Improve your NAND drawing', text: `You drew it with ${own} pieces, and it can be done with ${byId.nand.best}. It is used ${g === 1 ? 'once' : `${big(g)} times`} in here, so you would save ${big(g * (own - byId.nand.best))} pieces of silicon.` });
  return all;
}
function logicResults(lv, d) {
  const S = game.save, had = S.done[lv.id], n = gates(d, S.done), gain = settled(() => { if (!had || n <= gates(had, S.done)) S.done[lv.id] = clone(d); }), block = BLOCKS[lv.id];
  finished(lv, { n, gain, unit: 'NAND gate', extra: `That is ${big(n * 4)} transistors.`, fix: better(d), figure: block ? `<div class="drawn">${gateSvg(lv.id)}<p>You have a new block. It is called ${block.name}.</p></div>` : '' });
}
function traceResults() {
  const gain = settled(() => { game.save.done.trace = true; });
  sheet(`<h2 id="sheet-title">From a word to a result</h2><p>${TRACE.words.learn}</p>${gain}<div class="row"><button class="soft" data-do="again">Follow them again</button><button class="main" data-do="on">Next: ${HELLO.name}</button></div>`, { again: () => start(TRACE), on: () => { closeSheet(); start(HELLO); } }); party(true);
}
function bitsResults() {
  const gain = settled(() => { game.save.done.bits = true; });
  sheet(`<h2 id="sheet-title">You can count like a computer</h2><p>${BITS.words.learn}</p>${gain}<div class="row"><button class="soft" data-do="again">Do it again</button><button class="main" data-do="on">Next: ${step.half.name}</button></div>`, { again: () => start(BITS), on: () => { closeSheet(); start(step.half); } }); party(true);
}
// A level without a size: it works or it does not.
function plainResults(z, made, title) {
  const gain = settled(() => { game.save.done[z.id] = clone(made); }), next = nextOne(), ready = game.toDesk || partReady(z);
  sheet(`<h2 id="sheet-title">${title}</h2>${chapterDone(z)}<p>${z.words.learn}</p>${gain}<div class="row"><button class="soft" data-do="again">Do it again</button><button class="main" data-do="on">${ready ? 'See your computer' : next ? `Next: ${next.name}` : 'Back to the courses'}</button></div>`, { again: () => { closeSheet(); start(z); }, on: () => { closeSheet(); ready ? deskView() : goOn(); } }); party(true);
}
function codeResults(p, z) {
  const S = game.save, gain = settled(() => { S.done[z.id] = clone(p); }), ready = partReady(z);
  if (z === HELLO) { sheet(`<h2 id="sheet-title">Your program works</h2><p>${z.words.learn}</p>${gain}<div class="row"><button class="soft" data-do="less">Change it</button><button class="main" data-do="on">Next: ${CODE.name}</button></div>`, { less: closeSheet, on: () => { closeSheet(); start(CODE); } }); return party(true); }
  const next = nextOne(), after = z.words.after || (z === TIMES ? 'But it still reads one number at a time. In the next chapter, the ALU gets two numbers at once.' : 'Now you have a computer chip that does what you say. But it can only remember one number, and that is what you are going to change next.');
  sheet(`<h2 id="sheet-title">Your program works</h2>${chapterDone(z)}<p>${z.words.learn}</p><p>${after}</p>${gain}<div class="row"><button class="soft" data-do="less">Write another program</button><button class="main" data-do="on">${ready ? 'See your computer' : next ? `Next: ${next.name}` : 'Back to the courses'}</button></div>`, { less: closeSheet, on: () => { closeSheet(); ready ? deskView() : goOn(); } }); party(true);
}

// ---- the chip: your gate, over and over, and down to the atoms it is made of ----
function chipView() {
  const S = game.save, z = byId.nand, d = nand(), next = nextOne(), cpu = S.done.big || S.done.cpu; open('Everything you made', cpu ? 'Your processor' : 'Your chip', BACK.chip); document.body.classList.add('chip'); game.draft = null; game.back = null;
  const n = fits(d), put = s => { stage.drop(game.now); game.now = s; stage.show(s); }, total = cpu && gates(cpu, S.done), room = cpu && Math.floor(n / total);
  const chip = new ChipScene(stage, z, d, cpu && { total, parts: cpu.chips.filter(b => b && !BLOCKS[b].free).map(b => ({ name: BLOCKS[b].name, size: cost(b, S.done) })) });
  const first = cpu ? ['Processor', `<b>This is your processor, seen from above.</b> It has ${big(total)} NAND gates, and that makes ${big(total * 4)} transistors. A part that takes more gates also takes more room. ${room > 1 ? `The whole chip has room for ${big(room)} of these processors.` : ''}`]
    : ['Chip', `<b>This chip is filled with ${big(n)} copies of your gate.</b> The chip always has the same size, so a gate with fewer pieces is smaller, and more of them fit.${S.done.full ? ` There is room for ${big(Math.floor(n / gates(S.done.full, S.done)))} of your full adders.` : ''}`];
  const STOPS = [[...first, () => { put(chip); chip.near2(false); stage.view(chip.far); }],
    ['Gate', '<b>This is one of the gates, exactly as you drew it.</b> The whole chip is made of copies of this one drawing.', () => { put(chip); chip.near2(true); stage.view(chip.near); }],
    ['Atoms', '<b>This is the inside of one blue tile.</b> You are back at the first level: silicon atoms, with your phosphorus atoms between them.', () => { const c = new CrystalScene(stage); c.sync(S.design); put(c); stage.view({ ...c.view, size: [2, 2] }, true); stage.view(c.view); }]];
  let at = 0; const tabs = game.tabs(STOPS.map((x, i) => [String(i), x[0]]), '0', k => go(+k), true, 'stops');
  const go = i => { at = i; sound.whoosh(); STOPS[i][2](); for (const b of tabs.children) b.setAttribute('aria-pressed', +b.dataset.k === i); paint(); };
  const paint = () => { game.say(STOPS[at][1]); game.go(at < 2 ? 'Zoom in' : 'Zoom out', true, () => go((at + 1) % 3)); };
  game.body(tabs); if (next) game.alt(`Next: ${next.name}`, () => { sound.press(); start(next); }); else if (S.done.code) game.alt('Write a program', () => { sound.press(); start(CODE); }); else game.alt('Draw the gate again', () => { sound.press(); start(z); }); game.scene(chip); paint();
}

// ---- start ----
$('back').onclick = () => { sound.press(); home(); };
// The back button of a phone goes from a level to the start screen, and does not close the whole game at once.
addEventListener('popstate', () => { if (leaving) { leaving = false; if (!$('play').hidden) enter(); } else if (!$('play').hidden) home(); });
const setMute = m => { game.save.muted = m; mute(m); $('mute').setAttribute('aria-pressed', m); };
$('mute').onclick = () => { wake(); setMute(!game.save.muted); game.store(); }; setMute(game.save.muted);
for (const e of ['pointerdown', 'pointerup', 'click']) addEventListener(e, wake, { capture: true }); // Safari only starts sound at the end of a tap.
addEventListener('keydown', wake, { capture: true });
addEventListener('resize', () => { stage.refit(); }); new ResizeObserver(() => stage.refit()).observe($('play')); document.fonts?.ready.then(() => stage.refit());
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('cover').hidden && $('sheet').querySelector('[data-do=less],[data-do=no]')) closeSheet(); });
let scrolled; for (const id of ['shelf', 'home']) $(id).addEventListener('scroll', () => { clearTimeout(scrolled); scrolled = setTimeout(paintShelf, 160); }, { passive: true });
// A phone that runs out of memory can take the drawing away. Everything is saved, so load the game again, but not over and over.
$('view').addEventListener('webglcontextlost', () => {
  let last = 0; try { last = +sessionStorage.getItem('made-of-sand.lost') || 0; sessionStorage.setItem('made-of-sand.lost', Date.now()); } catch { last = Date.now(); }
  if (Date.now() - last > 60000) return location.reload();
  sheet('<h2 id="sheet-title">The picture stopped</h2><p>Your phone or browser took the drawing away, probably because it ran out of memory. Your progress is saved.</p><div class="row"><button class="main" data-do="go">Load the game again</button></div>', { go: () => location.reload() });
});
window.claude?.hot?.snapshot?.(() => game.save); music(game.save.music !== false);
// Playing without internet: works when the game stands on its own website. The browser keeps every file that the game has used.
if ('serviceWorker' in navigator && window.isSecureContext && !window.claude) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active?.postMessage([location.href, ...performance.getEntriesByType('resource').map(e => e.name)])).catch(() => { /* not allowed here */ });
home();
