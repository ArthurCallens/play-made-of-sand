// What a player gets for finishing the whole game: the way back from the screen to the first atom,
// a picture of the own chip to keep, and a game that runs on the own computer.
import { DeskScene } from './pc.js';
import { ChipScene } from './chip.js';
import { CrystalScene } from './atoms.js';
import { FetScene } from './inside.js';
import { BLOCKS, cost, gates } from './logic.js';
import { byId } from './puzzles.js';
import { nice, specs } from './specs.js';
import { H, W, fresh, move, pause, turn } from './snake.js';
import { calm } from './stage.js';
import { sound } from './sound.js';

const big = n => n.toLocaleString('en-US'), SITE = 'arthurcallens.github.io/play-made-of-sand';
export const nameOf = save => (typeof save.chip === 'string' && save.chip.trim().slice(0, 22)) || 'My first computer';

// ---- the way back ----
// api: { open, parts, gold, still(id), then }
export function wayBack(game, api) {
  const S = game.save, cpu = S.done.big || S.done.cpu, total = gates(cpu, S.done), nand = S.done.nand;
  const STOPS = [
    ['Your computer', '<b>This is your computer, and a program is running on it.</b> Come with me. We go back down, all the way to the place where you began.', () => { const s = new DeskScene(game.stage, api.parts(), { gold: api.gold }); s.on = 1; s.screen('desktop', ['It works.', 'And I know why.']); return s; }],
    ['Your processor', '<b>The program is a list of orders, and your processor follows them.</b> You chose these blocks, and you made every wire between them.', () => api.still('big')],
    ['Your chip', `<b>In reality, all those blocks lie on one chip.</b> Yours has ${big(total)} gates, and that makes ${big(total * 4)} transistors.`, () => new ChipScene(game.stage, byId.nand, nand, { total, parts: cpu.chips.filter(b => b && !BLOCKS[b].free).map(b => ({ name: BLOCKS[b].name, size: cost(b, S.done) })) })],
    ['Your adder', '<b>One of those blocks can add.</b> It does not know what a number is. It is only a few gates in the right order, and you found that order.', () => api.still('full')],
    ['Your gate', '<b>Every block is made of this one drawing.</b> You drew it with your finger, and it says no only when both buttons are pressed.', () => api.still('nand')],
    ['Your switch', '<b>In every gate there are switches.</b> A little charge on top decides if the electrons may pass. Nothing in a computer is more important than this.', () => { const s = new FetScene(game.stage, { circuit: false }); s.set({ on: 1, flow: 1, L: 1, W: 1 }); return s; }],
    ['Your first atoms', '<b>And here are your first atoms.</b> You put them in a crystal of sand, one by one. Everything else came from this.', () => { const s = new CrystalScene(game.stage); s.sync(S.design); return s; }],
  ]; let i = 0;
  const go = () => {
    const [title, text, make] = STOPS[i], s = make(), v = s.view; api.open(`The way back · ${i + 1} of ${STOPS.length}`, title); sound.whoosh(); sound.pluckAt(9 - i, 0.3); game.draft = null; game.back = null; game.shown = false; game.scene(s);
    if (!calm) { game.stage.view({ ...v, size: v.size.map(n => n * 2.6) }, true); game.stage.view(v); }
    game.say(text); game.body(); const last = i === STOPS.length - 1; game.go(last ? 'Give your chip a name' : 'Look deeper', true, () => { sound.press(); if (last) return api.then(); i++; go(); }); game.alt(i ? 'Back' : 'Skip', () => { sound.press(); if (!i) return api.then(); i--; go(); });
  }; go();
}

// ---- the picture of the chip ----
// hues: one color for every level that is solved, or null. There are 169 of them, so they fill a square of 13 by 13.
export function certificate(save, hues, gold) {
  const c = document.createElement('canvas'), X = 1080, Y = 1350; c.width = X; c.height = Y; const g = c.getContext('2d'), n = specs(save.done), metal = gold ? '#f3c64a' : '#cfd8df';
  const text = (t, y, size, weight, color, wide = X - 160) => { g.font = `${weight} ${size}px Archivo, sans-serif`; const w = g.measureText(t).width; if (w > wide) g.font = `${weight} ${size * wide / w}px Archivo, sans-serif`; g.fillStyle = color; g.fillText(t, X / 2, y); };
  const box = (x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, X, Y); g.textAlign = 'center';
  // The chip: a black package with metal legs, and a square for every level.
  const N = 13, S = 40, D = N * S, x0 = (X - D) / 2, y0 = 150; for (let i = 0; i < 14; i++) for (const [x, y, w, h] of [[x0 - 78, y0 + 4 + i * 37, 46, 18], [x0 + D + 32, y0 + 4 + i * 37, 46, 18], [x0 + 4 + i * 37, y0 - 78, 18, 46], [x0 + 4 + i * 37, y0 + D + 32, 18, 46]]) box(x, y, w, h, 4, gold ? '#d9a62e' : '#9aa7b2');
  box(x0 - 46, y0 - 46, D + 92, D + 92, 22, '#14202b'); if (gold) { g.strokeStyle = metal; g.lineWidth = 7; g.beginPath(); g.roundRect(x0 - 26, y0 - 26, D + 52, D + 52, 12); g.stroke(); }
  hues.forEach((h, i) => box(x0 + (i % N) * S + 2.5, y0 + ((i / N) | 0) * S + 2.5, S - 5, S - 5, 5, h || '#2b3946'));
  text(nameOf(save), 872, 92, 760, '#14202b'); text('I built this computer myself, from the first atom to the program.', 930, 31, 560, '#4b5a68');
  [[big(n.gates * 4), 'transistors'], [nice.speed(n.speed), 'orders per second'], [String(hues.filter(Boolean).length), `of ${hues.length} levels`]].forEach(([a, b], i) => { const w = 296, x = 80 + i * (w + 16); box(x, 976, w, 142, 16, '#ffffff'); g.save(); g.translate(x + w / 2 - X / 2, 0); text(a, 1046, 50, 740, '#14202b', w - 36); text(b, 1088, 27, 560, '#4b5a68', w - 36); g.restore(); });
  if (gold) text('Every level and every challenge solved', 1178, 33, 700, '#8a6200'); const d = new Date(save.when || Date.now()); text(d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), gold ? 1226 : 1194, 28, 560, '#4b5a68');
  g.fillStyle = '#14202b'; g.fillRect(0, Y - 84, X, 84); text(`Made of Sand  ·  ${SITE}`, Y - 32, 28, 600, '#e8e4d8'); return c;
}
// api: { sheet, close, hues, gold, done }
export async function keepsake(game, api) {
  const S = game.save; S.when ||= Date.now(); game.store(); try { await document.fonts?.load('700 40px Archivo'); } catch { /* another font will do */ }
  api.sheet(`<h2 id="sheet-title">This is your chip</h2><p>Every colored square is a level that you solved. Give your computer a name, and keep the picture.</p><label class="name">The name of your computer<input id="chip-name" maxlength="22" autocomplete="off" spellcheck="false" placeholder="My first computer"></label><img id="proof" alt="A picture of your chip, with its name and its numbers"><p class="small" id="said" aria-live="polite">You can also hold your finger on the picture to save it.</p><div class="row"><button class="soft" data-do="keep">Save or share it</button><button class="main" data-do="no">Done</button></div>`,
    { no: () => { api.close(); api.done(); }, keep: async () => {
      const said = t => { const p = document.getElementById('said'); if (p) p.textContent = t; }, blob = await new Promise(r => canvas.toBlob(r, 'image/png')), file = new File([blob], 'my-chip.png', { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'my-chip.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); said('The picture is on its way to your downloads. If nothing happens, hold your finger or right-click on the picture to save it.');
    } });
  const input = document.getElementById('chip-name'), img = document.getElementById('proof'); let canvas, timer; const paint = () => { canvas = certificate(S, api.hues, api.gold); img.src = canvas.toDataURL('image/png'); }; input.value = typeof S.chip === 'string' ? S.chip : ''; paint();
  input.oninput = () => { if (/[<>]/.test(input.value)) input.value = input.value.replace(/[<>]/g, ''); S.chip = input.value; game.store(); clearTimeout(timer); timer = setTimeout(() => input.isConnected && paint(), 180); };
}

// ---- snake ----
// api: { open, parts, gold, back }
export function snake(game, api) {
  const S = game.save, speed = specs(S.done).speed; let s = fresh(), on = false, wait = 0;
  api.open('On your own computer', 'Snake'); game.draft = null; game.back = null; game.shown = false;
  const scene = new DeskScene(game.stage, api.parts(), { gold: api.gold }); scene.on = 1; scene.view = { at: [0.3, 2.62, -2.5], size: [6.5, 4], el: 0.12 };
  const C = 40, x0 = (768 - W * C) / 2, y0 = 66, draw = g => {
    g.fillStyle = '#0c141b'; g.fillRect(0, 0, 768, 448); g.fillStyle = '#13222d'; g.fillRect(x0, y0, W * C, H * C); g.font = '700 28px Archivo, sans-serif'; g.fillStyle = '#7dffb8'; g.fillText(`Lamps ${s.score}`, x0, 44); g.textAlign = 'right'; g.fillText(`Best ${S.snake || 0}`, x0 + W * C, 44); g.textAlign = 'left';
    s.body.forEach(([x, y], i) => { g.fillStyle = i ? '#3f8ff0' : '#8fc2ff'; g.beginPath(); g.roundRect(x0 + x * C + 2, y0 + y * C + 2, C - 4, C - 4, 10); g.fill(); }); const [hx, hy] = s.body[0]; g.fillStyle = '#0c141b'; g.fillRect(x0 + hx * C + 11, y0 + hy * C + 18, 18, 5);
    if (s.food) { g.fillStyle = '#ffd257'; g.beginPath(); g.arc(x0 + s.food[0] * C + C / 2, y0 + s.food[1] * C + C / 2, 13, 0, 7); g.fill(); }
    if (!on) { g.fillStyle = 'rgba(12,20,27,.72)'; g.fillRect(x0, y0 + 110, W * C, 130); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '760 46px Archivo, sans-serif'; g.fillText(s.over ? (s.food ? 'The end' : 'You filled the screen') : 'Snake', 384, y0 + 170); g.font = '560 25px Archivo, sans-serif'; g.fillText(s.over ? `You lit ${s.score} ${s.score === 1 ? 'lamp' : 'lamps'}` : 'You are an electron. Go to the lamps.', 384, y0 + 212); g.textAlign = 'left'; }
  };
  const pad = Object.assign(document.createElement('div'), { className: 'arrows' }); pad.innerHTML = [['left', '←', 'Left'], ['up', '↑', 'Up'], ['down', '↓', 'Down'], ['right', '→', 'Right']].map(([k, t, l]) => `<button data-way="${k}" aria-label="${l}">${t}</button>`).join('');
  const steer = way => { if (!on) start(way); else turn(s, way); }, start = way => { s = fresh(); on = true; wait = 0.35; if (way) turn(s, way); panel(); scene.paint(draw); };
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) steer(b.dataset.way); }); pad.addEventListener('click', e => { if (!e.detail && e.target.dataset.way) steer(e.target.dataset.way); }); // The second one is for the keyboard.
  const panel = () => { game.say(on ? 'Steer with the arrows, or swipe over the screen.' : `<b>This game runs on the computer that you made.</b> ${s.over ? `Between two steps of the snake, your processor can follow about ${big(Math.round(speed * 1e9 * pause(s) / 1e6))} million orders. It is very bored.` : 'Do not hit the walls or your own tail.'}`); game.go(on ? 'Stop' : s.over ? 'Play again' : 'Start', true, () => { sound.press(); on ? end() : start(); }); game.alt('Back', () => { sound.press(); api.back(); }); };
  const end = () => { on = false; s.over = true; S.snake = Math.max(S.snake || 0, s.score); game.store(); sound.fail(); panel(); scene.paint(draw); };
  scene.each = dt => { if (!on || (wait -= dt) > 0) return; wait = pause(s); const r = move(s); if (r === 'eat') { sound.pluck(5 + s.score % 6); S.snake = Math.max(S.snake || 0, s.score); } if (s.over) return end(); scene.paint(draw); };
  let from = null; game.stage.pick(scene.glassy, scene, { down: (_, e) => { from = [e.clientX, e.clientY]; }, move: e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; steer(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'); from = [e.clientX, e.clientY]; }, up: () => { from = null; } });
  const keys = e => { if (game.now !== scene) return removeEventListener('keydown', keys); const way = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (way) { e.preventDefault(); steer(way); } }; addEventListener('keydown', keys);
  game.body(pad); game.scene(scene); panel(); scene.paint(draw); game.probe = () => ({ ...s, on });
}
