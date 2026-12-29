// One logic level: put blocks on the board, drag wires between their pins.
import { BoardScene } from './board.js';
import { BLOCKS, cost, flows, gates, levelById, MAX, opening, test } from './logic.js';
import { short } from './guide.js';
import { PUZZLES, SPARE } from './puzzles.js';
import { LOGIC } from './designs.js';
import { roads } from './specs.js';
import { sound } from './sound.js';
import { wrongBoard } from './wrong.js';

const past = new Map(); // undo, kept while the page is open
export function wireUp(game, lv) {
  const S = game.save, W = lv.words, z = PUZZLES.find(p => p.id === 'nand'); let d = structuredClone(S.drafts[lv.id] || S.done[lv.id] || opening(lv, S.done)), at = lv.free ? -1 : 0, tool = lv.use[0], group = 0, why = false, hint = 0, result, from = null, moved = false, start = null, note = '', was = {}, told = false, info = null, traced = null; // info: the block the rule box explains, or nothing for the rule of the level
  const undo = past.get(lv.id) || past.set(lv.id, []).get(lv.id), copy = () => structuredClone(d);
  const scene = new BoardScene(game.stage, lv, { own: { z, d: S.done.nand || SPARE }, on: { start: begin, move, end } });
  const save = (before, next) => { if (next) d = next; undo.push(before); if (undo.length > 60) undo.shift(); hint = 0; told = false; update(); };

  function begin(p) {
    if (game.locked) return; note = ''; start = p; moved = false; from = null; let pin = scene.near(p, undefined, 0.6); const cell = scene.cellAt(p), key = scene.inputAt(p);
    if (tool === 'x') return;
    // Starting on a block or a button means its output. Starting on a used input picks up that end of the wire.
    if (!pin && key) pin = key; if (!pin && cell?.block) pin = pinOf(cell, p); if (!pin) return;
    const q = scene.pins.get(pin); from = q.src || !d.wires[pin] ? pin : d.wires[pin]; if (!q.src && d.wires[pin]) from = { pin: d.wires[pin], old: pin };
    scene.glow(!scene.pins.get(from.pin || from).src);
  }
  const pinOf = (cell, p) => BLOCKS[cell.block].out.map((_, i) => `${cell.c}:${i}`).sort((a, b) => Math.abs(scene.pins.get(a).z - p.z) - Math.abs(scene.pins.get(b).z - p.z))[0];
  let here; function move(p) { here = p; if (!start) return; if (Math.hypot(p.x - start.x, p.z - start.z) > 0.35) moved = true; if (from && moved) scene.rubber(from.pin || from, p); }
  function end() {
    const p = moved ? here : start, f = from; scene.rubber(null); scene.glow(undefined); from = null; if (!start) return; const s = start; start = null; if (game.locked) return;
    if (!moved) return tap(s, f); if (!f) return;
    const a = f.pin || f, src = scene.pins.get(a).src; let b = scene.near(p, !src); const cell = scene.cellAt(p);
    // Let go anywhere on a block, a lamp or a button, and the wire finds a pin itself.
    if (!b && src) b = scene.outputAt(p) || (cell?.block && BLOCKS[cell.block].in.map((_, i) => `${cell.c}.${i}`).sort((x, y) => !!d.wires[x] - !!d.wires[y] || Math.abs(scene.pins.get(x).z - p.z) - Math.abs(scene.pins.get(y).z - p.z))[0]);
    if (!b && !src) b = scene.inputAt(p) || (cell?.block && pinOf(cell, p));
    const before = copy(); if (f.old) delete d.wires[f.old]; if (b) { const [to, by] = src ? [b, a] : [a, b]; d.wires[to] = by; sound.pluck(4 + Object.keys(d.wires).length % 5); } else if (f.old) sound.off(); else return; save(before);
  }
  function tap(p, f) {
    const cell = scene.cellAt(p), key = scene.inputAt(p), pin = scene.near(p, undefined, 0.42);
    if (tool === 'x') { const before = copy(); if (pin && d.wires[pin]) delete d.wires[pin]; else if (cell?.block) { d.chips[cell.c] = ''; for (const t in d.wires) if (t.startsWith(cell.c + '.') || d.wires[t].startsWith(cell.c + ':')) delete d.wires[t]; } else return; sound.off(); return save(before); }
    if (key) { sound.press(); const big = lv.num && !lv.bits?.includes(key), now = { ...scene.now, [key]: big ? ((scene.now[key] || 0) + 1) % MAX : scene.now[key] ? 0 : 1 }; was = scene.v; scene.state(now, flows(lv) ? was : {}, false); const k = flows(lv) ? -1 : lv.cases.findIndex(c => lv.in.every(i => c.now[i] === (now[i] || 0))); at = k; return panel(); }
    if (cell && !cell.block) { const before = copy(); d.chips[cell.c] = tool; sound.pluck(lv.use.indexOf(tool) + 2); return save(before); }
    if (cell?.block) info = cell.block;
    // A tap shows which wires belong to this pin or block. The same tap again, or a tap next to it, shows all of them.
    const id = pin || (cell?.block ? String(cell.c) : null), same = id && id === traced; traced = same ? null : id; scene.trace(traced);
    if (f || cell) { note = scene.focus ? 'You see only the wires of this part. Tap it again to see all wires.' : 'Keep your finger down and drag to another pin. That makes a wire.'; if (same) { note = ''; info = null; } panel(); }
  }
  // Shows case i. When the circuit remembers, everything before it has happened too.
  function show(i) { at = i; let v = {}; if (flows(lv)) for (let k = 0; k < i; k++) v = scene.state(lv.cases[k].now, v).v; scene.state(lv.cases[i].now, v); }
  function update() { S.drafts[lv.id] = d; game.store(); result = test(lv, d); traced = null; scene.sync(d); scene.trace(null); if (at < 0) scene.state(scene.now, flows(lv) ? scene.v : {}, false); else show(at); panel(); }

  const tray = document.createElement('div'), chips = document.createElement('div'), card = document.createElement('button'); tray.className = 'inks blocks'; chips.className = `cases logic ${lv.tick || lv.num || lv.cases[0]?.label || lv.cases[0]?.text ? 'deep' : ''}`; card.className = 'formula steady';
  tray.classList.toggle('many', lv.use.length > 4); tray.classList.toggle('lots', !lv.groups && lv.use.length > 6);
  // A block that could be smaller is marked, so the player knows where there is something to win.
  const fat = b => { const id = BLOCKS[b].four || b; return b !== 'nand' && S.done[id] && levelById[id] && gates(S.done[id]) > levelById[id].best; };
  const blocks = use => use.map(b => { const n = cost(b, S.done); return `<button data-k="${b}" aria-pressed="false"><strong>${BLOCKS[b].name}</strong><b class="${fat(b) ? 'fat' : ''}">${BLOCKS[b].free ? 'free' : `${n} ${n === 1 ? 'gate' : 'gates'}`}</b></button>`; }).join('') + '<button data-k="x" aria-pressed="false"><i class="ink x"></i>Eraser<b></b></button><button data-k="u"><i class="ink u"></i>Undo<b></b></button>';
  // In the workshop there are more blocks than fit on one row, so they are in groups.
  const pack = () => { const use = lv.groups ? lv.groups[group][1] : lv.use; tray.classList.toggle('many', use.length > 4); tray.innerHTML = blocks(use); }; pack();
  const groups = lv.groups && game.tabs(lv.groups.map(([t], i) => [String(i), t]), '0', k => { group = +k; tool = lv.groups[group][1][0]; info = tool; sound.tick(); pack(); panel(); });
  tray.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; note = ''; if (b.dataset.k === 'u') { if (undo.length) { d = undo.pop(); sound.off(); update(); } return; } const k = b.dataset.k; info = k === 'x' || (k === tool && k === info) ? null : k; tool = k; sound.tick(); panel(); };
  // With many cases, show a few and always one that still fails.
  const some = lv.cases.length > 8 && !flows(lv); let list = lv.cases.map((_, i) => i);
  const dots = i => { const c = lv.cases[i]; return `<button data-i="${i}">${c.label ? `<span class="sum">${c.label}</span>` : ''}${c.text ? `<span class="sum">${c.text}</span>` : `<span>${lv.in.map((k, n) => (lv.num && !lv.bits.includes(k) ? `<strong>${c.now[k]}</strong>` : `<i class="${c.now[k] ? 'on' + n : ''}${k.length > 2 ? ' long' : ''}">${k}</i>`)).join('')}</span>`}<span>${lv.num && !c.text ? '<s>→</s>' : ''}${lv.out.map(o => (lv.num ? `<strong>${lv.out.length > 1 ? `<small${lv.out.some(x => x.length > 3) ? ' class="long"' : ''}>${o}</small> ` : ''}${c.want[o] ?? '–'}</strong>` : `<em class="${c.want[o] ? 'lit' : ''}${o.length > 2 ? ' long' : ''}">${lv.out.length > 1 ? o : ''}</em>`)).join('')}</span><u></u></button>`; };
  chips.onclick = e => { const b = e.target.closest('button'); if (b && !game.locked) { sound.press(); note = ''; hint = 0; info = null; told = built(); show(+b.dataset.i); panel(); } }; card.onclick = () => { sound.tick(); if (info) return game.page(info, null, lv.use); why = !why; panel(); };

  const built = () => d.chips.some(Boolean) || Object.keys(d.wires).length > 0;
  // The workshop has no task: it only says what this board is, and lets the clock tick.
  function freePanel() {
    const n = gates(d, S.done), r = roads(d, lv, S.done), clock = d.chips.some(b => b && BLOCKS[b].next), long = r.long;
    game.say(note ? `<b>${note}</b>` : scene.calm === false ? '<b>This circuit never comes to rest.</b> An output leads back to its own input and changes itself again and again.' : n ? `<b>${n} NAND gates, so ${(n * 4).toLocaleString('en-US')} transistors.</b>${long > 0 ? ` The longest road goes through ${long} gates.` : ''}` : W.ask);
    for (const b of tray.children) { const k = b.dataset.k; if (k === 'u') b.disabled = !undo.length; else b.setAttribute('aria-pressed', k === tool); }
    card.hidden = !info; card.classList.add('block'); if (info) card.innerHTML = short(info);
    if (clock || lv.num) game.go('Let the clock tick', clock, () => { sound.tick(); note = ''; scene.state(scene.now, scene.v, true); panel(); }); else game.go('Show the table', built(), () => { sound.press(); game.table(lv, d); });
    game.alt('Workshop', () => { sound.press(); game.shop(); }); game.fit();
  }
  function panel() {
    if (lv.free) return freePanel();
    const good = result.cases.filter(c => c.ok).length, N = lv.cases.length, open = lv.out.find(o => !d.wires[o]);
    if (some) { const bad = lv.cases.findIndex((_, i) => !result.cases[i].ok); list = [...(lv.show || [5, 6, 11, 15])]; if (bad >= 0 && !list.includes(bad)) list[0] = bad; if (at >= 0 && !list.includes(at)) list[1] = at; }
    chips.innerHTML = list.map(dots).join(''); chips.style.setProperty('--n', list.length > 10 ? 6 : list.length > 8 ? 5 : lv.num && lv.in.length > 3 && (!lv.bits.length || !lv.cases[0].text) ? 3 : list.length > 6 ? 4 : list.length === 5 ? 5 : list.length > 4 ? 3 : lv.in.length > 3 && lv.in[0].length > 1 && !lv.num ? 2 : list.length);
    [...chips.children].forEach(b => { const i = +b.dataset.i, ok = result.cases[i].ok; b.className = `${i === at ? 'live' : ''} ${ok ? 'ok' : ''}`; b.lastChild.textContent = ok ? '✓' : '✗'; });
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${W.hints[hint - 1]}` : note ? `<b>${note}</b>` : scene.calm === false ? `<b>This circuit never comes to rest.</b> An output leads back to its own input and changes itself again and again. ${lv.use.includes('box') ? 'Put a BOX block in the loop, so that it only takes one step per tick.' : lv.use.includes('flip') ? 'Put a TICK block in the loop, so that it only takes one step per tick.' : 'Take one of the wires in the loop away.'}` : result.over && good === N ? `<b>It works, but it has ${result.over} ${result.over === 1 ? 'block' : 'blocks'} too many.</b> You may use ${lv.most}.` : (told && at >= 0 && wrongBoard(lv, result, at)) || (result.slow && good === N ? '<b>The numbers are right, but a signal goes through two ADD blocks in one tick.</b> The clock is too fast for that. Put a BOX between them.' : W.ask));
    for (const b of tray.children) { const k = b.dataset.k; if (k === 'u') b.disabled = !undo.length; else b.setAttribute('aria-pressed', k === tool); }
    card.classList.toggle('block', !!info); card.innerHTML = info ? short(info) : why ? `<p>${W.why}</p>` : `<div><span>${W.f}</span></div>`;
    const says = told && at >= 0 && !result.cases[at].ok;
    if (!result.ok && good < N && !open && !hint && !says && scene.calm !== false) game.go('What is wrong?', 'ask', () => { sound.tick(); note = ''; info = null; told = true; show(result.cases.findIndex(c => !c.ok)); panel(); });
    else game.go(result.ok ? 'Test it' : open ? (lv.num ? 'The screen has no wire yet' : lv.out.length > 1 ? `Lamp ${open} has no wire yet` : 'The lamp has no wire yet') : good === N ? (result.over ? `At most ${lv.most} blocks` : 'Too slow for this clock') : `${good} of ${N} ${flows(lv) ? 'steps' : 'situations'} work`, result.ok, finish);
    game.alt('Hint', () => game.help(lv, n => { info = null; hint = n; panel(); }, () => { info = null; save(copy(), structuredClone(LOGIC[lv.id])); })); game.fit();
  }
  async function finish() {
    hint = 0; note = ''; game.lock(true); const run = some ? list : lv.cases.map((_, i) => i);
    for (const i of run) { show(i); sound.pluck(3 + (i % 8)); [...chips.children].forEach(b => b.classList.toggle('live', +b.dataset.i === i)); await game.run(run.length > 4 ? 0.65 : 0.9, () => {}); }
    game.lock(false); game.logicResults(lv, d);
  }
  scene.d = d; game.body(...(lv.free ? [card, groups, tray] : [card, chips, tray])); game.scene(scene); update();
  if (['inv', 'asblock'].includes(lv.id) && !d.chips.some(Boolean)) { note = ''; const c = scene.cells[4], ring = game.stage.tag('<i></i>', [c.x, 0.3, c.z], scene, 'ring'), old = scene.sync.bind(scene); scene.sync = x => { if (x.chips.some(Boolean)) game.stage.untag(ring); old(x); }; }
  game.probe = () => d; game.board = scene;
}
