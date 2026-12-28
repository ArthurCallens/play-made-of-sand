// Writing a program that talks to the SSD, and watching it run on the map of the computer.
import { ORDERS, SHORT } from './logic.js';
import { EXIT, LINES, drive, words } from './device.js';
import { sound } from './sound.js';

export function driveLevel(game, task, scene, done) {
  const S = game.save, W = task.words, P = structuredClone([S.drafts[task.id], S.done[task.id]].find(Array.isArray) || Array(task.lines || LINES).fill([0, 0])), el = c => Object.assign(document.createElement('div'), { className: c });
  // What the number of an order may be: a place, a line of this program or the way out, or a number from 0 to 15.
  const upTo = k => Array.from({ length: k }, (_, i) => i), range = o => (o > 3 ? upTo(4) : o > 1 ? [...upTo(P.length), EXIT] : upTo(16));
  let at = 0, live = -1, hint = 0, note = '', busy = false, mem = null;
  const store = el('pills places'), list = el('lines long tight'), edit = el('edit'), home = task.rom ? 'rom' : 'ram', rest = () => { scene.light(null); mem = null; };
  list.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; at = +b.dataset.i; note = ''; sound.tick(); panel(); };
  edit.innerHTML = `<div class="tabs">${SHORT.map((s, o) => `<button data-o="${o}" aria-label="${ORDERS[o]}">${s}</button>`).join('')}</div><div class="step"><button data-n="-1" aria-label="One less">−</button><output></output><button data-n="1" aria-label="One more">+</button></div>`;
  edit.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; let [o, n] = P[at]; if (b.dataset.o) { o = +b.dataset.o; const l = range(o); if (!l.includes(n)) n = l.at(-1); } else { const l = range(o); n = l[(l.indexOf(n) + +b.dataset.n + l.length) % l.length]; } P[at] = [o, n]; hint = 0; note = ''; sound.pluck(n % 9); S.drafts[task.id] = P; game.store(); rest(); panel(); };
  function panel() {
    store.innerHTML = task.places.map((p, i) => `<span>${p}: <b>${mem ? mem[i] : i === 3 && task.write !== undefined ? '?' : 0}</b></span>`).join('');
    list.innerHTML = P.map((p, i) => `<button data-i="${i}" aria-pressed="${i === at}" class="${i === live ? 'live' : ''}"><small>${i}</small>${words(task, p)}</button>`).join('');
    const [o, n] = P[at]; for (const b of edit.querySelectorAll('[data-o]')) b.setAttribute('aria-pressed', +b.dataset.o === o); edit.querySelector('output').textContent = o > 3 ? task.places[n] : o < 2 ? `Number ${n}` : n === EXIT ? `Go to the ${task.exit}` : `Go to line ${n}`;
    list.classList.toggle('running', busy); if (busy) return; game.say(hint ? `<b>Hint ${hint} of 2.</b> ${W.hints[hint - 1]}` : note || W.ask); game.go('Run the program', true, run); game.alt('Hint', () => game.help(task, n => { hint = n; panel(); }));
  }
  async function run() {
    busy = true; hint = 0; note = ''; game.lock(true); sound.press(); let bad = '';
    for (let k = 0; k < task.tries.length && !bad; k++) {
      const { ticks, fail } = drive(task, P, k), slow = k ? 'Now the SSD is slower.' : task.rom ? 'You press the power button.' : 'The app asks the operating system.';
      for (const t of ticks) {
        live = t.at; mem = t.mem; panel(); scene.light([...new Set([home, 'cpu', ...t.links.flatMap(([id]) => scene.ends[id])])], t.links); if (!game.hurry) t.done ? sound.thud() : sound.tick();
        game.say(`<b>${t.done ? (t.done.piece ? `Piece ${t.done.piece} is in the RAM.` : `${t.done.bits} is in place ${t.done.place} of the SSD.`) : slow}</b> Line ${t.at} says ${words(task, [t.o, t.n])}. The total is ${t.a}.`);
        await game.run(t.done ? 0.8 : k ? 0.16 : 0.32, () => {}); if (game.now !== scene) return;
      }
      bad = fail; if (!bad) sound.pluck(7);
    }
    live = -1; busy = false; game.lock(false); if (!bad) { panel(); S.done[task.id] = structuredClone(P); return done(P); }
    sound.off(); note = `<b>${bad}`; rest(); panel();
  }
  game.body(store, list, edit); game.scene(scene); rest(); panel(); game.probe = () => P;
}
