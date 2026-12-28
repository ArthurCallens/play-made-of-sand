// The page with the player's own computer: what is in it, how good it is, and the power button. Also the opening and the ending of the game.
import { DeskScene } from './pc.js';
import { MAIN } from './courses.js';
import { UPGRADES, ideal, nice, specs, wins } from './specs.js';
import { ChipScene } from './chip.js';
import { SPARE, byId } from './puzzles.js';
import { nameOf } from './finale.js';
import { sound } from './sound.js';

const big = n => n.toLocaleString('en-US'), el = c => Object.assign(document.createElement('div'), { className: c });
// What the computer does when a part is missing, in the order in which a real one finds out.
const MISSING = [
  ['board', 'off', '<b>Nothing happens.</b> The power has nowhere to go, because there is no finished motherboard that connects the parts.'],
  ['cpu', 'on', '<b>The fans turn, but that is all.</b> Without a finished processor, nobody follows the start-up program.'],
  ['ram', 'beep', '<b>Beep, beep, beep.</b> The processor runs the start-up program, but it cannot find a finished memory. A real computer beeps in the same way.'],
  ['gpu', 'beep', '<b>It starts, but the screen stays dark.</b> Without a finished graphics chip, nobody draws the picture.'],
  ['ssd', 'text', '<b>There is a picture.</b> But the start-up program looks for the operating system, and there is no finished SSD to find it on.', ['Memory: OK', 'Graphics: OK', 'Looking for an SSD...', 'No start-up disk found.']],
  ['soft', 'text', '<b>The SSD is there, but it is empty.</b> The start-up program finds no operating system on it.', ['Memory: OK', 'Graphics: OK', 'SSD: OK', 'No operating system found.']],
  ['modern', 'text', '<b>It almost starts.</b> But this operating system wants a modern processor, and you have not finished that course yet.', ['Memory: OK', 'Graphics: OK', 'SSD: OK', 'This processor is too old.']],
  ['all', 'text', '<b>All parts are there, but they do not work together yet.</b> The last course connects them.', ['Memory: OK', 'Graphics: OK', 'SSD: OK', 'Waiting for the start-up program...']],
];
// api: { open(over, title), parts(), start(id), course(id), sheet, home, party }
export function desk(game, api) {
  const S = game.save, part = api.parts(), full = id => part[id] >= 1, all = MAIN.every(c => full(c.id)), land = MAIN.map(c => c.id).filter(id => full(id) && !S.placed?.includes(id)); let note = '', busy = false, lost = null;
  api.open('Everything you made', 'Your computer'); const won = api.gold && !S.placed?.includes('extra'); S.placed = [...MAIN.map(c => c.id).filter(full), ...(api.gold ? ['extra'] : [])]; if (won) note = '<b>You solved everything that is in this game, even the hardest puzzles.</b> From now on, your processor is made of gold.'; game.store();
  const s = new DeskScene(game.stage, part, { names: true, land, gold: api.gold, press: () => { if (!busy) power(); } }), body = el('desk'); s.landed = () => sound.thud();
  function panel() {
    const now = specs(S.done), top = ideal(S.done), list = now.built ? wins(S.done).slice(0, 3) : [], own = UPGRADES.filter(u => now.own.includes(u.id)), next = UPGRADES.find(u => !now.own.includes(u.id));
    const card = (name, value, unit, good) => `<div><small>${name}</small><b>${value}</b><span>${unit}</span><i><u style="width:${Math.round(100 * Math.min(1, good))}%"></u></i></div>`;
    body.innerHTML = `${now.built ? `<div class="specs">${card('Speed', nice.speed(now.speed), 'orders per second', now.speed / top.speed)}${card('Size', nice.size(now.size), 'square micrometers', top.size / now.size)}${card('Power use', nice.power(now.power), 'millionths of a watt', top.power / now.power)}</div><p class="small">${list.length ? 'A full bar means that your parts are as good as I can make them.' : '<b>Your parts are as good as I can make them.</b>'} A signal passes ${now.long} gates in one tick, one after another. The numbers are a simple estimate.</p>` : '<p class="small">Finish “Your processor” in the CPU course. Then you see here how fast, small and economical your own chip is.</p>'}`
      + list.map(w => `<button class="fix" data-level="${w.id}"><b>Improve ${w.id === 'nand' ? 'your NAND drawing' : `“${api.name(w.id)}”`}</b><span>Your computer can become ${[w.faster > 0.004 && `${Math.max(1, Math.round(w.faster * 100))}% faster`, w.smaller > 0.004 && `${Math.max(1, Math.round(w.smaller * 100))}% smaller`].filter(Boolean).join(' and ')}.</span></button>`).join('')
      + (now.built ? `<div class="ups">${own.map(u => `<span class="ok" title="${u.text}">✓ ${u.name}</span>`).join('')}${UPGRADES.filter(u => !now.own.includes(u.id)).map(u => `<button data-level="${u.id}">${u.name}</button>`).join('')}</div>${next ? `<p class="small"><b>${next.name}</b> would help too. ${next.text}</p>` : ''}` : '');
    if (all && S.ended) body.insertAdjacentHTML('afterbegin', `<div class="prize"><button data-prize="snake"><b>Play Snake</b><span>on your computer</span></button><button data-prize="back"><b>The way back</b><span>to your first atom</span></button><button data-prize="keep"><b>Your chip</b><span>a picture to keep</span></button></div>`);
    const done = MAIN.filter(c => full(c.id)).length; game.say(note || (all ? '<b>Every part of this computer comes from you.</b> Press the power button.' : Object.values(part).some(Boolean) ? `<b>${done} of ${MAIN.length} parts are finished.</b> Every course that you finish puts a part in your computer. Press the power button to see how far it gets.` : '<b>This is your desk. The glass parts are not there yet.</b> Every course that you finish puts a real part in your computer.'));
    game.go(lost ? `Next course: ${lost.name}` : s.on ? 'Switch it off' : 'Press the power button', true, () => { if (lost) { sound.press(); return api.course(lost.id); } s.on ? off() : power(); }); game.alt(lost ? 'Try again' : 'Back', () => { sound.press(); lost ? power() : api.home(); }); game.fit();
  }
  function off() { sound.off(); s.on = 0; s.button.down = 0; s.screen('off'); note = ''; lost = null; panel(); }
  async function power() {
    if (busy) return; busy = true; lost = null; s.on = 0; s.screen('off'); sound.press(); s.button.down = 1; const gone = MISSING.find(([id]) => !full(id)), wait = async t => { await game.run(t, () => {}); return game.now === s; }; game.lock(true); game.say('<b>You press the power button.</b>');
    if (!await wait(0.5)) return; s.button.down = 0; if (gone?.[0] !== 'board') { s.on = 1; sound.whoosh(); } if (!await wait(0.9)) return;
    if (gone) {
      const [id, mode, text, lines] = gone; if (mode === 'beep') for (let i = 0; i < 3; i++) { sound.beep(); if (!await wait(0.35)) return; } if (mode === 'text') for (let i = 1; i <= lines.length; i++) { s.screen('text', lines.slice(0, i)); sound.tick(); if (!await wait(0.55)) return; }
      if (mode === 'off') sound.dull(); lost = MAIN.find(c => !full(c.id)); note = lost.id === id || id === 'all' ? text : `${text} You make that in the ${MAIN.find(c => c.id === id).name} course.`; busy = false; game.lock(false); return panel();
    }
    const boot = [`${nameOf(S)}`, 'Start-up program from the ROM', 'Memory: OK', 'Graphics: OK', 'SSD: OK', 'Copying the operating system to the RAM', 'Jump!']; game.say('<b>The start-up program runs.</b> You know every step of this now.');
    for (let i = 1; i <= boot.length; i++) { s.screen('text', boot.slice(0, i)); sound.tick(); if (!await wait(0.6)) return; }
    const n = specs(S.done); s.screen('desktop', ['It works.', `${big(n.gates)} gates in the processor`, `${big(n.gates * 4)} transistors`, 'and it all began with one atom']); api.party(); game.say('<b>Your computer works.</b> You made it, from the first atom to the program on the screen.'); if (!await wait(2.6)) return;
    busy = false; game.lock(false); note = '<b>Your computer works.</b> You made it, from the first atom to the program on the screen.'; panel(); if (!S.ended) { S.ended = true; game.store(); } api.ending(n);
  }
  body.onclick = e => { const p = e.target.closest('[data-prize]'); if (p && !game.locked) { sound.press(); return api.prize(p.dataset.prize); } const b = e.target.closest('[data-level]'); if (b && !game.locked) { sound.press(); api.start(b.dataset.level); } };
  game.body(body); game.scene(s); panel(); game.probe = () => ({ part, on: s.on, mode: s.mode, lost: lost?.id });
}

// The very first minute: where this is going.
export function opening(game, api) {
  const all = Object.fromEntries(MAIN.map(c => [c.id, 1])), z = byId.nand;
  const STEPS = [
    ['<b>This is a computer.</b> You use one every day, in your pocket or on your desk. But hardly anybody knows how it really works.', () => { const s = new DeskScene(game.stage, all); s.on = 1; s.screen('desktop', ['Hello.', 'I can only do one thing:', 'follow very simple orders.', 'But I am very fast.']); return s; }],
    ['<b>Its heart is a chip.</b> On it are billions of tiny switches, and all of them do the same simple thing: they let electricity through, or they do not.', () => { const s = new ChipScene(game.stage, z, SPARE); s.near2(false); return s; }],
    ['<b>That chip is made of sand.</b> Sand contains silicon, and silicon is a crystal of atoms. With a few other atoms in it, it becomes a switch.', () => api.crystal()],
    ['<b>Now it is your turn.</b> This is your desk, and it is still empty. You begin with one atom, and you go on until your own computer starts.', () => new DeskScene(game.stage, {})],
  ]; let at = 0; api.open('Made of Sand', 'How it begins'); const go = () => { sound.whoosh(); game.shown = false; game.scene(STEPS[at][1]()); game.say(STEPS[at][0]); game.body(); game.go(at < 3 ? 'Go on' : 'Place your first atom', true, () => { sound.press(); at < 3 ? (at++, go()) : end(); }); game.alt(at < 3 ? 'Skip' : '', end); };
  const end = () => { game.save.intro = true; game.store(); game.shown = false; api.first(); }; go();
}
