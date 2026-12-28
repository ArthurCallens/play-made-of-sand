// Making a chip in layers, and a map with parts that can be tapped.
import * as THREE from 'three';
import { mat, box } from './kit.js';
import { print } from './pipeline.js';
import { HIGH, PLANS, WIDE, coat, columns, empty, etch, made, polish } from './fab.js';
import { sound } from './sound.js';

const flat = (text, w, d, px = 60, color = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), print(text, Math.round(w * 160), Math.round(d * 160), px, color)); m.rotation.x = -Math.PI / 2; return m; };
export const LAYERS = { id: 'layers', kind: 'layers', name: 'Built with light', best: 0, words: {
  story: '<p>Until now you drew everything by hand. Nobody can do that for billions of transistors. So a chip is <b>printed with light</b>, a bit like a photo, one layer after another.</p><p>Every layer of wires takes four steps:</p><p><b>Glass.</b> The whole chip gets a thin layer of glass, because glass does not conduct.<br><b>Etch.</b> Light shines through a plate with holes in it, the <b>mask</b>. Where the light falls, the glass is taken away.<br><b>Copper.</b> The whole chip is covered with copper, which also fills the holes.<br><b>Polish.</b> A machine rubs off the top until it is flat. Copper is left only in the holes, and those are your wires.</p><p>You see a tiny chip from the side, and you are the factory. Make the wires that are on the plan.</p>',
  hints: ['Every layer needs the same four steps: glass, etch, copper, polish. Before you etch, open the mask exactly where the plan shows copper in that layer.', 'For the bridge, make three layers from the bottom to the top. Open 1, 2, 4, 6 and 7 for the first layer, 2 and 6 for the second one, and 2 to 6 for the third one.'],
  learn: 'You let two wires cross without touching. In your drawing puzzles that was not possible, because you had only one layer. A modern chip has more than ten layers of wires like these, on top of the transistors. For the smallest parts, the factory uses light that no eye can see, with a wavelength of only 13.5 nanometers. The machine that makes this light is as large as a bus, and only one company in the world builds it: ASML, in the Netherlands.' } };
// ---- layers ----
const STUFF = { G: '#cfe0ea', C: '#d08a3e' };
export class LayerScene {
  constructor(stage, onTap = null) {
    this.root = new THREE.Group(); this.floor = -0.75; this.view = { at: [0, 1.55, 0], size: [8.4, 5.7], el: 0.3, az: 0.22 }; const ground = box(WIDE + 0.5, 0.6, 2.4, mat('#4d82ec', { roughness: 0.5 }), 0.08); ground.position.y = -0.33; this.root.add(ground);
    this.cells = Array.from({ length: WIDE * HIGH }, (_, i) => { const m = box(0.98, 0.56, 2, mat(STUFF.G, { roughness: 0.4 }).clone(), 0.04); m.position.set(i % WIDE - 3, 0.27 + Math.floor(i / WIDE) * 0.57, 0); m.visible = false; this.root.add(m); return { m, x: i % WIDE, y: Math.floor(i / WIDE), pop: 0 }; });
    this.mask = Array.from({ length: WIDE }, (_, x) => { const m = box(0.96, 0.12, 2, mat('#33475a', { roughness: 0.4 }).clone(), 0.03), ray = box(0.7, 3.1, 1.4, new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.35, depthWrite: false }), 0.02), hit = new THREE.Mesh(new THREE.BoxGeometry(1, 3.4, 2), new THREE.MeshBasicMaterial({ visible: false })), top = new THREE.Mesh(new THREE.BoxGeometry(1, 0.14, 2), hit.material); ray.castShadow = false; m.position.set(x - 3, 3.75, 0); ray.position.set(x - 3, 2.1, 0); hit.position.set(x - 3, 1.7, 0); top.position.copy(m.position); ray.visible = false; this.root.add(m, ray, hit, top); if (onTap) for (const part of [hit, top]) stage.pick(part, this, { tap: () => onTap(x) }); return { m, ray }; }); this.light = 0; this.open = [];
  }
  sync() {} show(cols, open) { this.open = open; for (const c of this.cells) { const k = cols[c.x][c.y]; if (k && !c.m.visible) c.pop = 1; c.m.visible = !!k; if (k) c.m.material.color.set(STUFF[k]); } this.mask.forEach((q, x) => { q.m.visible = !open[x]; }); }
  tick(dt) { this.light = Math.max(0, this.light - dt * 1.6); this.mask.forEach((q, x) => { q.ray.visible = this.light > 0 && !!this.open[x]; q.ray.material.opacity = this.light * 0.6; }); for (const c of this.cells) { c.pop = Math.max(0, c.pop - dt * 4); c.m.position.y = 0.27 + c.y * 0.57 + c.pop * 0.6; } }
}
export function layersLevel(game, z, done) {
  let round = 0, cols, open, hint = 0, steps; const undo = [], plan = document.createElement('div'), tools = document.createElement('div'); plan.className = 'plan'; tools.className = 'tabs fab'; const Q = () => PLANS[round];
  const scene = new LayerScene(game.stage, x => { if (game.locked) return; open = open.map((o, i) => (i === x ? !o : o)); hint = 0; sound.tick(); paint(); });
  const paint = () => { scene.show(cols, open); panel(); }, load = () => { cols = empty(); open = Array(WIDE).fill(false); undo.length = 0; steps = 0; hint = 0; paint(); };
  tools.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked || b.disabled) return; const k = b.dataset.k; hint = 0; if (k === 'u') { [cols, open, steps] = undo.pop(); sound.tick(); return paint(); } undo.push([cols, open, steps]); steps++; if (k === 'E') { cols = etch(cols, open); scene.light = 1; sound.whoosh(); } else if (k === 'P') { cols = polish(cols); sound.pluck(2); } else { cols = coat(cols, k); sound.pluck(k === 'C' ? 6 : 4); } paint(); };
  function panel() {
    const goal = columns(Q().rows), H = Q().rows.length, ok = made(cols, Q()); plan.innerHTML = `<b>The plan</b><svg viewBox="0 0 ${WIDE * 20} ${H * 14}" aria-hidden="true">${goal.map((s, x) => [...s].map((k, y) => `<rect x="${x * 20 + 0.5}" y="${(H - 1 - y) * 14 + 0.5}" width="19" height="13" rx="2" fill="${STUFF[k]}" stroke="#14202b" stroke-width=".6"/>`).join('')).join('')}</svg><small>${steps} steps</small>`;
    tools.innerHTML = [['G', 'Glass'], ['E', 'Etch'], ['C', 'Copper'], ['P', 'Polish'], ['u', 'Undo']].map(([k, t]) => `<button data-k="${k}" ${k === 'u' && !undo.length || k === 'E' && !open.some(Boolean) ? 'disabled' : ''}>${t}</button>`).join('');
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${z.words.hints[hint - 1]}` : ok ? '<b>This is exactly what the plan shows.</b>' : `<b>${round ? 'The left and the right wire must be connected, without touching the wire in the middle. Build the bridge.' : 'Make the layer on the plan.'}</b> Tap a column to open or close the mask above it. Etching removes the top piece of every open column.`);
    game.go(ok ? (round ? 'Finish' : 'Next plan') : 'Not like the plan yet', ok, () => { sound.press(); if (round < PLANS.length - 1) { round++; return load(); } done(); }); game.alt('Hint', () => game.help(z, n => { hint = n; panel(); }, () => { undo.push([cols, open, steps]); cols = columns(Q().rows); steps = Q().steps; hint = 0; paint(); }));
  }
  game.body(plan, tools); game.scene(scene); load(); game.probe = () => ({ round, cols, open }); game.board = scene;
}

// ---- a map ----
// parts: [id, name, x, y, width, height, color] on a field of 10 by 10.
export class MapScene {
  constructor(stage, parts, onTap = null) {
    this.root = new THREE.Group(); this.floor = -0.5; this.view = { at: [0, 0, 0], size: [8.8, 9.2], el: 1.05 }; const S = 0.8, plate = box(8.6, 0.4, 8.6, mat('#1c2731', { roughness: 0.45 }), 0.12); plate.position.y = -0.21; this.root.add(plate);
    this.parts = parts.map(([id, name, x, y, w, h, color]) => { const W = w * S - 0.08, D = h * S - 0.08, m = box(W, 0.3, D, mat(color, { roughness: 0.45 }).clone(), 0.05), words = name.split(' '), two = words.length > 1 && W < name.length * 0.27, text = two ? `${words.slice(0, Math.ceil(words.length / 2)).join(' ')}\n${words.slice(Math.ceil(words.length / 2)).join(' ')}` : name, long = Math.max(...text.split('\n').map(l => l.length)), px = Math.min(76, W * 160 / long / 0.66, D * 160 / (two ? 2.5 : 1.5)), t = flat(text, W, D, px); m.position.set((x + w / 2 - 5) * S, 0.15, (y + h / 2 - 5) * S); t.position.set(m.position.x, 0.31, m.position.z); this.root.add(m, t); const p = { id, name, m, t, up: 0, to: 0 }; if (onTap) stage.pick(m, this, { tap: () => onTap(id, name), hover: v => { m.material.emissive.set(v ? '#222222' : '#000000'); } }); return p; });
  }
  sync() {} rise(id) { for (const p of this.parts) p.to = p.id === id ? 1 : 0; }
  tick(dt) { for (const p of this.parts) { p.up += (p.to - p.up) * Math.min(1, dt * 8); p.m.position.y = 0.15 + p.up * 0.4; p.t.position.y = 0.31 + p.up * 0.4; } }
}
export function layersStill(stage) { const s = new LayerScene(stage); s.show(columns(PLANS[1].rows), Array(WIDE).fill(true)); s.tick(1); s.view = { ...s.view, at: [0, 0.8, 0], size: [8, 4.4] }; return s; }
