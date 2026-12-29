// One puzzle: pick a material, paint on the floor, and see at once what the electrons do.
import { FloorScene } from './drawing.js';
import { blank, check, isHole, lines, padAt, run, used } from './floor.js';
import { DiodeScene, FetScene } from './inside.js';
import { HALF } from './puzzles.js';
import { SOLUTIONS } from './solutions.js';
import { sound } from './sound.js';
import { wrongDrawing } from './wrong.js';

const past = new Map(); // undo, kept while the page is open

const INKS = { n: 'Blue', p: 'Pink', g: 'Gate', m: 'Metal' };

export function play(game, z, back) {
  const S = game.save, W = z.words; let d = structuredClone(S.drafts[z.id] || S.done[z.id] || (z.from && (S.done[z.from] || HALF)) || blank(z)), at = 0, tool = Object.keys(z.stock)[0], why = false, hint = 0, told = false, result, wires; // told: explain what is wrong in the situation on screen
  const undo = past.get(z.id) || past.set(z.id, []).get(z.id), free = i => !padAt(z, i) && !isHole(z, i), put = (s, i, ch) => s.slice(0, i) + ch + s.slice(i + 1);
  const scene = new FloorScene(game.stage, z, {
    start(i) { if (game.locked) return; if (looking) return enter(i); undo.push(d); if (undo.length > 60) undo.shift(); stroke = d; paint(i); },
    over(i) { if (!game.locked && stroke) paint(i); },
    end() { if (looking || !stroke) return; if (undo.at(-1) === d) undo.pop(); stroke = null; panel(); },
    press(k) { if (game.locked || looking) return; jump({ ...scene.now, [k]: scene.now[k] ? 0 : 1 }); },
    flip() { if (!game.locked && !looking) jump({ ...scene.now, flip: scene.now.flip ? 0 : 1 }); },
  }); let stroke = null, warned = false, ring = null, looking = false, rings = [], inside = null;
  if (back) at = back;

  function paint(i) {
    if (!free(i)) return; const f = d.floor[i], g = d.gate[i]; let next = d;
    if (tool === 'x') { if (g === 'g') next = { ...d, gate: put(d.gate, i, '.') }; else if (f !== '.') next = { ...d, floor: put(d.floor, i, '.') }; }
    else if (tool === 'g') { if (g !== 'g') next = { ...d, gate: put(d.gate, i, 'g') }; }
    else if (f !== tool) next = { ...d, floor: put(d.floor, i, tool) };
    if (next === d) return; game.stage.untag(ring); ring = null;
    if (tool !== 'x' && used(next)[tool] > z.stock[tool]) { if (!warned) { sound.dull(); warned = true; const b = tray.querySelector(`[data-k=${tool}]`); b.classList.remove('empty'); void b.offsetWidth; b.classList.add('empty'); setTimeout(() => { warned = false; }, 500); } return; }
    d = next; hint = 0; told = false; tool === 'x' ? sound.off() : sound.pluck(({ n: 0, p: 2, g: 5, m: 4 })[tool] + (used(d).all % 5)); update();
  }
  // Shows the situation that belongs to these buttons, if the puzzle asks about it.
  function jump(now) { sound.press(); const k = z.cases.findIndex(c => Object.keys({ A: 0, B: 0, flip: 0 }).every(x => (c.now[x] || 0) === (now[x] || 0))); if (k >= 0) at = k; hint = 0; told = used(d).all > 0; scene.set(now, z.cases[at].want); panel(); }
  function update() {
    S.drafts[z.id] = d; game.store(); wires = lines(z, d); result = check(z, d); scene.lineOn = i => { const w = wires[i]; return w?.length === 1 && scene.now[w] ? w : ''; };
    scene.want = z.cases[at].want; scene.sync(d); panel();
  }

  const tray = document.createElement('div'), chips = document.createElement('div'), card = document.createElement('button');
  tray.className = 'inks'; chips.className = 'cases'; card.className = 'formula';
  tray.innerHTML = Object.keys(z.stock).map(k => `<button data-k="${k}" aria-pressed="false"><i class="ink ${k}"></i>${INKS[k]}<b></b></button>`).join('') + '<button data-k="x" aria-pressed="false"><i class="ink x"></i>Eraser<b>&nbsp;</b></button><button data-k="u"><i class="ink u"></i>Undo<b>&nbsp;</b></button>';
  tray.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; if (b.dataset.k === 'u') { if (undo.length) { d = undo.pop(); sound.off(); update(); } return; } tool = b.dataset.k; sound.tick(); panel(); };
  const dots = c => `${'A' in c.now ? `<i class="${c.now.A ? 'a' : ''}">A</i>` : ''}${'B' in c.now ? `<i class="${c.now.B ? 'b' : ''}">B</i>` : ''}${'flip' in c.now ? `<i class="cell">${c.now.flip ? '− +' : '+ −'}</i>` : ''}`;
  chips.innerHTML = z.cases.map((c, i) => `<button data-i="${i}"><span>${dots(c)}</span><span>${z.lamps.map(l => `<em class="${c.want[l.id] ? 'lit' : ''}">${scene.lamps.find(o => o.id === l.id)?.name || ''}</em>`).join('')}</span><u></u></button>`).join(''); chips.style.setProperty('--n', z.cases.length); chips.hidden = z.cases.length < 2;
  chips.onclick = e => { const b = e.target.closest('button'); if (b && !game.locked) { at = +b.dataset.i; hint = 0; told = used(d).all > 0; sound.press(); scene.set({ A: 0, B: 0, flip: 0, ...z.cases[at].now }, z.cases[at].want); inside ? peek() : panel(); } };
  card.onclick = () => { why = !why; sound.tick(); panel(); };

  // ---- look inside ----
  // Every border and every gate in the drawing can be opened up and seen from the side.
  const small = i => 'np'.includes(d.floor[i]);
  const spots = () => [...scene.state.borders.map(b => ({ kind: 'border', p: b.p, n: b.n, at: scene.at(b.p).map((x, k) => (x + scene.at(b.n)[k]) / 2) })), ...[...d.gate].map((g, i) => g === 'g' && d.floor[i] !== '.' && small(i) && { kind: 'gate', i, at: scene.at(i) }).filter(Boolean)];
  function look(on) {
    looking = on; rings.forEach(r => game.stage.untag(r)); rings = []; const list = on ? spots() : [];
    for (const s of list) rings.push(game.stage.tag('<i></i>', [s.at[0], 0.5, s.at[1]], scene, 'ring small')); if (!on) return panel(); game.say('<b>Where do you want to look inside?</b> Tap a ring.'); game.go('Back to the drawing', true, () => { sound.press(); look(false); }); game.alt(null); game.look(null);
  }
  function enter(i) {
    const [x, y] = scene.at(i), s = spots().map(q => ({ q, far: Math.hypot(q.at[0] - x, q.at[1] - y) })).sort((a, b) => a.far - b.far)[0]; if (!s || s.far > 1.1) return; looking = false; sound.whoosh();
    const q = s.q, view = q.kind === 'border' ? new DiodeScene(game.stage, { circuit: false }) : new FetScene(game.stage, { circuit: false, type: d.floor[q.i] }); inside = { q, view, tags: [] }; const now = { ...scene.now }; game.scene(view); game.look(null); inside.now = now;
    if (q.kind === 'border') { inside.tags = [game.stage.tag('', [-3.4, 2, 0.6], view, 'amp'), game.stage.tag('', [3.4, 2, 0.6], view, 'amp')]; } game.body(chips); peek();
  }
  function peek() {
    const { q, view, tags } = inside, s = run(z, d, { A: 0, B: 0, flip: 0, ...z.cases[at].now }), V = x => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1); panel(true); let text;
    if (q.kind === 'border') {
      const v = s.volt[q.p] - s.volt[q.n], here = s.borders.find(b => b.p === q.p && b.n === q.n); view.set({ v: !(v > 0.7) || here?.on ? v : 0.35 }); tags[0].el.textContent = `${V(s.volt[q.p])} V`; tags[1].el.textContent = `${V(s.volt[q.n])} V`;
      text = here?.on ? '<b>This border is open.</b> The pink side is more positive than the blue side. That pushes electrons and gaps towards each other, the hill is flat, and the current flows.' : v < -0.05 ? '<b>This border is closed.</b> The blue side is more positive than the pink side. That pulls electrons and gaps apart, so the empty layer in the middle grows and nothing can cross it.' : '<b>This border is closed.</b> There is hardly any voltage here, so the electrons cannot climb the hill.';
    } else {
      const kind = d.floor[q.i], name = lines(z, d)[q.i], high = z.cases[at].now[name] || 0, on = !s.off[q.i], who = kind === 'n' ? 'electrons' : 'gaps';
      view.set({ on, flow: Math.hypot(...s.flow[q.i]) > 0.01, L: 1, W: 1.6 }); const press = `Button ${name} is ${high ? 'pressed, so the gate is positive' : 'released, so the gate is negative'}.`;
      text = !name ? '<b>This gate is not connected to a button.</b> Without a charge it cannot do anything.' : on ? `<b>This switch is on.</b> ${press} It pulls ${who} to the glass, and they form a bridge.` : `<b>This switch is off.</b> ${press} It pushes the ${who} away from the glass, so there is no bridge.`;
    }
    game.say(text); game.alt(null); game.go('Back to the drawing', true, () => { sound.press(); play(game, z, at); });
  }

  // Says what goes wrong in the situation on screen, as the physics of it, not as an instruction.
  function dimmest() { const l = z.lamps.find(l => { const w = z.cases[at].want[l.id], I = scene.state.light[l.id] * w; return w && I > z.need * 0.1 && I < z.need; }); return l ? Math.abs(scene.state.light[l.id]) : 0; }
  // Only where one road feeds the lamp do the numbers simply add up.
  const counts = () => !z.dark && scene.state.waste < (z.spare ?? 1) && dimmest() > 0;
  function trouble() {
    const s = scene.state; if (hint) return `<b>Hint ${hint} of 2.</b> ${W.hints[hint - 1]}`;
    if (result.tangled) return '<b>The gate lines of A and B touch each other.</b> Now they are one line, and the silicon does not know which button to follow. Erase a piece between them.';
    if (s.waste >= (z.spare ?? 1)) return '<b>This is a short circuit.</b> Current runs straight from plus to minus without passing a lamp, and that empties the battery. Look for the path that connects plus to minus.';
    if (told && !result.cases[at].ok) return wrongDrawing(z, result, at);
    if (counts()) return `<b>The lamp is too dim, because the path resists too much.</b> The numbers show how much each tile resists.${z.stock.p ? ' A pink tile counts double, because gaps move more slowly than electrons.' : ''} Make the path shorter or wider.`;
    return W.ask;
  }
  function panel(quiet) {
    const u = used(d), good = result.cases.filter(c => c.ok).length, N = z.cases.length; if (!quiet) game.say(trouble());
    for (const b of tray.children) { const k = b.dataset.k; if (k === 'u') { b.disabled = !undo.length; continue; } b.setAttribute('aria-pressed', k === tool); if (k !== 'x') b.lastChild.textContent = z.stock[k] - u[k]; }
    [...chips.children].forEach((b, i) => { b.classList.toggle('live', i === at); const ok = result.cases[i].ok; b.className = `${i === at ? 'live' : ''} ${ok ? 'ok' : ''}`; b.lastChild.textContent = ok ? '✓' : '✗'; });
    card.innerHTML = why ? `<p>${W.why}</p>` : `<div><span>${W.f}</span></div>`;
    if (quiet) return; game.look(spots().length ? () => { sound.tick(); look(true); } : null);
    const dim = dimmest(); scene.numbers(counts());
    // Something is on the floor, but it does not work yet: offer to say why.
    if (!result.ok && u.all && !hint && !result.tangled && scene.state.waste < (z.spare ?? 1) && !(told && !result.cases[at].ok) && !(dim && !z.dark)) game.go('What is wrong?', 'ask', () => { sound.tick(); told = true; at = result.cases.findIndex(c => !c.ok); scene.set({ A: 0, B: 0, flip: 0, ...z.cases[at].now }, z.cases[at].want); panel(); });
    else game.go(result.ok ? 'Test it' : dim && !z.dark ? `Too dim: ${dim.toFixed(1)} of ${z.need} mA` : N === 1 ? (z.dark ? 'The output is not a 1 yet' : 'The lamp is off') : `${good} of ${N} situations work`, result.ok, finish);
    game.alt('Hint', () => game.help(z, n => { hint = n; panel(); }, () => { undo.push(d); d = structuredClone(SOLUTIONS[z.id]); hint = 0; told = false; game.stage.untag(ring); ring = null; update(); })); game.fit();
  }
  async function finish() {
    hint = 0; game.lock(true);
    for (let i = 0; i < (z.cases.length > 1 ? z.cases.length : 1); i++) { at = i; scene.set({ A: 0, B: 0, flip: 0, ...z.cases[i].now }, z.cases[i].want); sound.pluck(3 + i * 2); [...chips.children].forEach((b, k) => b.classList.toggle('live', k === i)); await game.run(z.cases.length > 1 ? 0.9 : 1.1, () => {}); }
    game.lock(false); game.results(z, d);
  }
  // The very first puzzle shows where to put your finger.
  if (z.id === 'wire' && !used(d).all) { const [x, y] = scene.at(z.map.join('').indexOf('+') + 1); ring = game.stage.tag('<i></i>', [x, 0.3, y], scene, 'ring'); }
  scene.d = d; scene.now = { A: 0, B: 0, flip: 0, ...z.cases[at].now }; game.body(card, chips, tray); update(); game.scene(scene); scene.sync(d); panel(); game.probe = () => d;
}
