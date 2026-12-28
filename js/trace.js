// Follow one order through the player's own processor: turn it into bits, then tap the block that works next.
import { BoardScene } from './board.js';
import { BLOCKS, PARTS, SHORT, SPARE_CPU, TRACED, levelById } from './logic.js';
import { INFO } from './guide.js';
import { byId, SPARE } from './puzzles.js';
import { sound } from './sound.js';

const NEED = ['rom', 'pc', 'alu', 'reg', 'zero', 'decode'];
export const TRACE = { id: 'trace', kind: 'trace', name: 'Follow one order', best: 0, words: {
  story: '<p>What happens between the moment you write an order and the moment it is done? In this level you follow two orders through your own processor, from start to end.</p><p>Words like <b>SUB 1</b> are called <b>assembly code</b>. Each word stands for exactly one order of the processor. But a processor cannot read words. A program called the <b>assembler</b> first translates every line into bits, which are ones and zeros. This time, you are the assembler.</p><p>After that, a processor always does the same things. It <b>fetches</b> the order from the memory, it <b>decodes</b> what the order means, it <b>executes</b> it, and it <b>writes down</b> the result.</p>',
  learn: 'This is how every order is processed, in your chip and in a real one: fetch, decode, execute, write. Nobody in there understands the word SUB. The bits only switch transistors on and off, and that sends the current along the right path. A real processor has many more orders, many blocks like KEEP, and a large memory next to it. It works on several orders at the same time, and it does billions of ticks per second.' } };

export function trace(game, done) {
  const S = game.save, mine = S.done.cpu, cpu = structuredClone(mine && NEED.every(b => mine.chips.includes(b)) ? mine : SPARE_CPU), lv = { ...levelById.cpu, program: TRACED };
  let part = 0, i = -1, bits = [0, 0, 0, 0, 0, 0], note = '', ring = null, v, over = false;
  const scene = new BoardScene(game.stage, lv, { own: { z: byId.nand, d: S.done.nand || SPARE }, on: { start: tap, move() {}, end() {} } });
  const card = document.createElement('div'), strip = document.createElement('div'), pills = document.createElement('div'); card.className = 'formula plain'; strip.className = 'bits'; pills.className = 'pills';
  const P = () => PARTS[part], order = () => TRACED[P().line], num = b => b.reduce((s, x) => 2 * s + x, 0), O = () => num(bits.slice(0, 2)), N = () => num(bits.slice(2)), text = () => `${SHORT[order()[0]]} ${order()[1]}`;
  const veil = list => { scene.veil = new Set(cpu.chips.flatMap((b, c) => (list.includes(b) ? [c] : []))); scene.paint(); }, unring = () => { game.stage.untag(ring); ring = null; };

  strip.onclick = e => { const b = e.target.closest('button'); if (!b || i >= 0 || game.locked) return; const k = +b.dataset.i; bits[k] = 1 - bits[k]; sound.pluck(bits[k] ? 5 : 2); note = ''; panel(); };
  function tap(p) {
    if (i < 0 || over || game.locked) return; const block = scene.cellAt(p)?.block; if (!block) return; const s = P().steps[i];
    if (block !== s.tap) { sound.off(); note = `That is ${BLOCKS[block].name}. ${INFO[block].what}`; return panel(); }
    unring(); sound.pluck(3 + i); scene.cellAt(p).pop = 1; let hide = P().hide.filter(b => !P().steps.slice(0, i + 1).some(x => x.tap === b));
    // Nobody asks about the ALU in a jump: it also calculates, but nothing writes it down.
    if (part && s.tap === 'decode') hide = [];
    if (s.tick) { v = scene.state({}, v).v; hide = PARTS[0].hide; } else if (P().steps.slice(0, i).some(x => x.tick)) hide = PARTS[0].hide;
    veil(hide); note = ''; i++; if (i === P().steps.length) over = true; panel();
  }
  function go() {
    sound.press(); note = ''; if (i < 0) { i = 0; return panel(); }
    if (part === PARTS.length - 1) return done(); part++; i = -1; over = false; bits = bits.map(() => 0); veil(P().hide); panel();
  }
  function panel() {
    const s = P().steps[i], before = P().steps[i - 1], good = O() === order()[0] && N() === order()[1];
    game.say(i < 0 ? `<b>Line ${P().line} says ${text()}. Translate it into bits.</b> Tap the bits to switch them on.` : over ? `${before.then} <b>${part ? 'You followed two orders from start to end.' : 'Now follow the next order.'}</b>` : `${note || before?.then || 'The bits are stored in the memory now.'} <b>${s.ask}</b>`);
    card.innerHTML = i < 0 ? `<div>${SHORT.slice(0, 4).map((x, o) => `<span>${x} = ${o}</span>`).join('')}</div>` : `<div><span>${text()}</span><span>→</span><span>${bits.slice(0, 2).join('')} ${bits.slice(2).join('')}</span></div>`;
    const group = (name, from, worth, n) => `<div><small>${name} = ${n}</small><p>${worth.map((w, k) => `<button data-i="${from + k}" aria-pressed="${!!bits[from + k]}" aria-label="${name}, the bit worth ${w}"><b>${bits[from + k]}</b><small>${w}</small></button>`).join('')}</p></div>`;
    strip.innerHTML = group('Order', 0, [2, 1], O()) + group('Number', 2, [8, 4, 2, 1], N()); strip.hidden = i >= 0;
    pills.innerHTML = P().steps.map((x, k) => `<span class="${k < i ? 'ok' : k === i ? 'live' : ''}">${x.name}</span>`).join(''); pills.hidden = i < 0;
    if (i < 0) { game.go(good ? 'Store it in the memory' : `This does not say ${text()} yet`, good, go); game.alt('Hint', () => { sound.tick(); note = ''; game.say(`<b>${SHORT[order()[0]]} is order ${order()[0]}, and the number is ${order()[1]}.</b> The small numbers show what each bit is worth. ${order()[0] === 3 ? 'To make 3, you need the bits 2 and 1.' : 'To make 1, you only need the last bit.'}`); }); } else if (over) { game.go(part ? 'I followed it' : 'Next order', true, go); game.alt(''); } else {
      game.go('Tap a block on the board', false); game.alt('Hint', () => { sound.tick(); unring(); const c = scene.cells.find(x => x.block === s.tap); ring = game.stage.tag('<i></i>', [c.x, 0.5, c.z], scene, 'ring'); });
    }
  }
  game.body(card, strip, pills); game.scene(scene); scene.sync(cpu); v = scene.state({}, scene.state({}, {}, false).v).v; veil(P().hide); panel(); game.board = scene; game.probe = () => ({ part, i, over, tap: P().steps[i]?.tap });
}
