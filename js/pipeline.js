// The level with the pipeline: put the orders in a better order, and watch them go through the four steps.
import * as THREE from 'three';
import { mat, metal, box } from './kit.js';
import { ROUNDS, STAGES, allowed, schedule, show, solved } from './flow.js';
import { sound } from './sound.js';

export const FLOW = { id: 'flow', kind: 'flow', name: 'Keep the line moving', best: 0, words: {
  story: '<p>A processor is a pipeline too. Every order goes through four steps: <b>fetch</b>, <b>decode</b>, <b>execute</b> and <b>write</b>. You know them from the level “Follow one order”. In a pipeline, four orders are inside at the same time, each in its own step.</p><p>But sometimes an order needs a number that is not there yet. The memory is slow, so a LOAD takes longer than an ADD. The next order then has to <b>wait</b>, and everything behind it waits too.</p><p>You can help. When you put an order that needs nothing in between, the waiting time is used for work. But be careful: the answer must stay the same.</p>',
  hints: ['An order waits when it needs a register that a LOAD just before it is still filling. Look for a line that does not need that register, and put it in between.', 'Put all the LOAD orders at the top, and the ADD orders below them, in the order in which you load their numbers.'],
  learn: 'You did the work of two clever parts of a computer. The program that translates code already puts the orders in a good order. And a modern processor does it once more by itself: it looks hundreds of orders ahead, and it starts every order as soon as its numbers are there. This is called out-of-order execution. The fastest chips even have several pipelines side by side, so they finish several orders in one tick.' } };
const INK = ['#4d82ec', '#ee7599', '#f0a53a', '#3dbcac', '#8a63d8', '#8fb84a'];

export function print(text, w, h, size, color, ground) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (ground) { g.fillStyle = ground; g.fillRect(0, 0, w, h); } g.fillStyle = color; g.font = `720 ${size}px Archivo, sans-serif`; g.textAlign = 'center'; const rows = text.split('\n'); rows.forEach((r, i) => g.fillText(r, w / 2, h / 2 + size * (0.35 + (i - (rows.length - 1) / 2) * 1.05)));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, transparent: true });
}
// Four stations in a row. Every order is a block that moves from one to the next.
export class FlowScene {
  constructor() {
    this.root = new THREE.Group(); this.floor = -0.55; this.view = { at: [0, 0.1, 0.1], size: [11.4, 5.4], el: 0.95 }; this.now = 0; this.cars = [];
    const plate = box(10.8, 0.5, 3.6, mat('#1d6352', { roughness: 0.55 }), 0.14); plate.position.y = -0.25; this.root.add(plate);
    const belt = box(10.2, 0.08, 1.15, mat('#1c2731', { roughness: 0.6 }), 0.03); belt.position.set(0, 0.03, -0.25); this.root.add(belt);
    STAGES.forEach((name, i) => {
      const x = this.x(i), edge = box(2.02, 0.06, 1.62, mat('#a9cfc3', { roughness: 0.7 }), 0.02), pad = box(1.92, 0.08, 1.52, mat('#287561', { roughness: 0.6 }), 0.02); edge.position.set(x, 0.06, -0.25); pad.position.set(x, 0.07, -0.25); this.root.add(edge, pad);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.55), print(name, 336, 88, 62, '#fff')); sign.rotation.x = -Math.PI / 2; sign.position.set(x, 0.02, 1.1); this.root.add(sign);
      for (const z of [-1.2]) { const post = box(1.5, 0.5, 0.16, metal('#c3cbd3'), 0.04); post.position.set(x, 0.3, z); this.root.add(post); }
    });
  }
  x(i) { return (i - 1.5) * 2.5; }
  set(lines, plan, ink) {
    for (const c of this.cars) { this.root.remove(c); c.children.forEach(m => m.geometry.dispose()); }
    this.plan = plan; this.cars = lines.map((l, i) => {
      const g = new THREE.Group(), b = box(1.75, 0.6, 1.3, mat(INK[ink[i]], { roughness: 0.42 }), 0.1), t = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), print(show(l).replace(' ', '\n'), 340, 240, 100, '#fff')); t.rotation.x = -Math.PI / 2; t.position.y = 0.305; g.add(b, t); this.root.add(g); return g;
    }); this.place();
  }
  // Where an order is at time t. It glides during the last part of a tick.
  spot(r, t) { const at = [r.F, r.D, r.E, r.W, r.W + 1], k = at.filter(x => t >= x).length - 1, next = at[k + 1], glide = next === undefined ? 0 : Math.max(0, 1 - (next - t) / 0.35), e = glide * glide * (3 - 2 * glide); return k < 0 ? -1 + (t > r.F - 0.35 ? 1 - (r.F - t) / 0.35 : 0) : k > 3 ? 4 : k + e; }
  place() { this.cars.forEach((c, i) => { const s = this.spot(this.plan.rows[i], this.now); c.visible = s > -0.98 && s < 3.98; const size = s < 0 ? 1 + s : s > 3 ? 4 - s : 1; c.scale.setScalar(Math.max(0.01, size)); c.position.set(this.x(Math.max(-0.4, Math.min(3.4, s))), 0.42, -0.25); }); }
  sync() {}
  tick(dt) { if (!this.plan) return; if (!this.held) { this.now += dt * 1.1; if (this.now > this.plan.ticks + 1.2) this.now = -0.5; } this.place(); }
}
export function still() { const s = new FlowScene(), l = ROUNDS[1].lines; s.held = true; s.set(l, schedule(l, 0), l.map((_, i) => i)); s.now = 3.2; return s; }

export function flowLevel(game, done) {
  let round = 0, lines, ink, picked = -1, hint = 0, note = ''; const scene = new FlowScene(), chart = document.createElement('div'), pills = document.createElement('div'); chart.className = 'chart'; pills.className = 'pills';
  const R = () => ROUNDS[round], load = () => { lines = R().lines.map(l => [...l]); ink = lines.map((_, i) => i); picked = -1; hint = 0; note = ''; scene.now = -0.5; panel(true); };
  chart.onclick = e => {
    const b = e.target.closest('button'); if (!b || game.locked) return; const i = +b.dataset.i; hint = 0; note = '';
    if (picked < 0 || picked === i) { picked = picked === i ? -1 : i; sound.tick(); return panel(); }
    // Take the picked line out, and put it back at the place of the other one.
    const [l] = lines.splice(picked, 1), [c] = ink.splice(picked, 1); lines.splice(i, 0, l); ink.splice(i, 0, c); picked = -1; scene.now = -0.5; sound.pluck(3 + i); panel(true);
  };
  function panel(fresh) {
    const plan = schedule(lines, R().wait), same = allowed(lines, R().lines), n = plan.ticks, first = plan.rows.findIndex(r => r.waits); if (fresh) scene.set(lines, plan, ink);
    const width = Math.max(n, schedule(R().lines, R().wait).ticks); chart.style.setProperty('--t', width);
    chart.innerHTML = lines.map((l, i) => { const r = plan.rows[i], cell = (from, to, t, cls = '') => `<i class="${cls}" style="grid-column:${from + 1}/${to + 1};--bar:${INK[ink[i]]}">${t}</i>`; return `<button data-i="${i}" aria-pressed="${i === picked}"><b>${show(l)}</b><span>${cell(r.F, r.F + 1, 'F')}${r.D > r.F + 1 ? cell(r.F + 1, r.D, '', 'wait') : ''}${cell(r.D, r.D + 1, 'D')}${r.waits ? cell(r.D + 1, r.E, '', 'wait') : ''}${cell(r.E, r.W, 'E')}${cell(r.W, r.W + 1, 'W')}</span></button>`; }).join('');
    pills.innerHTML = `<span class="${n <= R().goal ? 'ok' : ''}">${n} ticks, and ${R().goal} is possible</span><span class="${same ? 'ok' : 'no'}">${same ? 'The answer is the same' : 'The answer is different'}</span>`;
    const base = !same ? '<b>Now the program gives a different answer.</b> An order uses a register before the right number is in it. Move the line back.' : n > R().goal ? `<b>Move the lines, so that no order has to wait.</b> Tap a line, and then tap the place where it has to go. ${first >= 0 ? `Now “${show(lines[first])}” waits for R${plan.rows[first].for}. The striped pieces are waiting time.` : ''}` : '<b>Nobody waits anymore.</b> At almost every tick, another order is finished.';
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${FLOW.words.hints[hint - 1]}` : picked >= 0 ? `<b>Tap the place where “${show(lines[picked])}” has to go.</b> Tap it again to leave it where it is.` : base);
    const ok = same && n <= R().goal; game.go(ok ? 'Run the program' : same ? 'Somebody still has to wait' : 'The answer has to stay the same', ok, run); game.alt('Hint', () => game.help(FLOW, n => { picked = -1; hint = n; panel(); }, () => { const best = solved(R()); ink = best.map(l => R().lines.indexOf(l)); lines = best.map(l => [...l]); picked = -1; hint = 0; note = ''; scene.now = -0.5; panel(true); }));
  }
  async function run() {
    game.lock(true); picked = -1; scene.held = true; const n = scene.plan.ticks; let last = -1;
    await game.run(n * 0.42, k => { scene.now = k * n; const t = Math.floor(scene.now); if (t !== last && t < n) { last = t; if (!game.hurry) sound.pluck(2 + t % 8); const c = scene.plan.rows.filter(r => t >= r.F && t <= r.W).length; game.say(`<b>Tick ${t + 1} of ${n}.</b> ${c === 1 ? 'One order is inside.' : `${c} orders are inside at the same time.`}`); } });
    if (game.now !== scene) return; scene.held = false; game.lock(false); if (round < ROUNDS.length - 1) { round++; load(); game.say('<b>That works. Now the memory is even slower: the number comes two ticks late.</b> Tap a line, and then tap the place where it has to go.'); return; } done();
  }
  game.body(pills, chart); game.scene(scene); load(); game.probe = () => ({ round, lines }); game.board = scene;
}
