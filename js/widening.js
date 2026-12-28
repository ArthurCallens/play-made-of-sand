// The level that opens the ADD and the BOX, and shows how wide real chips are.
import * as THREE from 'three';
import { mat, box, wire } from './kit.js';
import { print } from './pipeline.js';
import { COUNTS, WIDTHS, add, bitsOf, chained, most, numberOf, smallest, ticked } from './wide.js';
import { sound } from './sound.js';

export const WIDE = { id: 'widen', kind: 'widen', name: 'Inside ADD and BOX', best: 0, words: {
  story: '<p>Up to now, every wire carried a single 1 or 0. In the next level you start to work with whole numbers from 0 to 15. For that you get two bigger blocks, called <b>ADD</b> and <b>BOX</b>.</p><p>There is nothing new inside them. An ADD is <b>four of your FULL blocks</b> in a row, one for every bit of the number. A BOX is <b>four of your TICK blocks</b>.</p><p>In this level you open both of them and repair what is wrong. After that, you find out how far a real chip can count.</p>',
  learn: 'The very first processor on one chip, from 1971, worked with 4 bits, just like yours. Today it is 64, but the idea is still the same: more blocks next to each other. There is one difference. In a long row, the last block would have to wait for all the carries before it. So a real chip has extra gates that work out several carries at the same time.' } };

const X = i => (1.5 - i) * 2.25, flat = (w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), null); m.rotation.x = -Math.PI / 2; return m; };
const texts = {}, sign = (m, t, px = 80) => { m.material = texts[`${t}|${px}`] ||= print(t, 256, 128, px, '#fff'); };
const YELLOW = '#e0a21f', DARK = '#3a4a57';
// Four blocks in a row, the one that is worth 1 on the right. rows: 2 for ADD (two numbers), 1 for BOX.
export class RowScene {
  constructor(stage, name, rows, onTap = null) {
    this.root = new THREE.Group(); this.floor = -0.55; this.view = { at: [0, 0, -0.1], size: [10.1, 7.4], el: 1.02 }; this.rows = rows; const plate = box(9.7, 0.5, 6.9, mat('#1d6352', { roughness: 0.55 }), 0.14); plate.position.set(0, -0.26, -0.1); this.root.add(plate);
    const tile = (x, z) => { const m = box(0.92, 0.26, 0.66, mat(DARK, { roughness: 0.5 }).clone(), 0.06), t = flat(1.5, 0.75); m.position.set(x, 0.13, z); t.position.set(x, 0.275, z); this.root.add(m, t); return { m, t }; }, rod = (x, z, Z) => { const r = box(0.1, 0.08, Math.abs(Z - z), mat('#d3a347', { roughness: 0.4 }), 0.02); r.position.set(x, 0.05, (z + Z) / 2); this.root.add(r); };
    this.blocks = [0, 1, 2, 3].map(i => {
      const x = X(i), g = new THREE.Group(), body = box(1.35, 0.5, 1.8, mat('#1c2731', { roughness: 0.35 }).clone(), 0.1), t = flat(1.3, 0.65), worth = flat(1.7, 0.85); body.position.y = 0.26; t.position.y = 0.52; sign(t, name, 72); g.add(body, t); g.position.set(x, 0, 0); this.root.add(g); worth.position.set(x, 0.01, 2.75); sign(worth, String(2 ** i), 74); this.root.add(worth); rod(x, rows === 2 ? -2.6 : -2, 1.8);
      const b = { g, body, t, pop: 0, in: rows === 2 ? [tile(x, -2.85), tile(x, -1.85)] : [tile(x, -2.1)], out: tile(x, 1.85) };
      if (rows === 2) { b.pin = { out: this.pin(x - 0.87, 0.5), in: this.pin(x + 0.87, -0.5) }; } return b;
    }); this.wires = [];
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(9.7, 6.9), new THREE.MeshBasicMaterial({ visible: false })); sheet.rotation.x = -Math.PI / 2; sheet.position.y = 0.3; this.root.add(sheet); if (onTap) stage.pick(sheet, this, { down: h => onTap(h.point) });
  }
  pin(x, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), mat('#8b98a5', { roughness: 0.35 }).clone()); m.position.set(x, 0.3, z); this.root.add(m); return m; }
  near(p) { let best = null, far = 0.85; this.blocks.forEach((b, i) => { for (const k of ['in', 'out']) { const q = b.pin[k].position, d = Math.hypot(q.x - p.x, q.z - p.z); if (d < far) { far = d; best = { i, k }; } } }); return best; }
  sync() {}
  bit(c, v) { c.m.material.color.set(v ? YELLOW : DARK); sign(c.t, String(v), 92); }
  show({ tops, out, carry = [], from = null, held = null, loose = -1 }) {
    this.blocks.forEach((b, i) => { b.in.forEach((c, r) => this.bit(c, tops[r][i])); this.bit(b.out, out[i]); b.body.material.color.set(i === loose ? '#8a3b2e' : '#1c2731'); if (b.pin) { b.pin.out.material.color.set(carry[i] ? YELLOW : '#8b98a5'); b.pin.out.scale.setScalar(held === i ? 1.6 : 1); b.pin.in.material.color.set(from[i] !== null && carry[from[i]] ? YELLOW : '#4f9df0'); b.pin.in.scale.setScalar(held !== null && from[i] === null ? 1.35 : 1); } });
    for (const w of this.wires) { this.root.remove(w); w.geometry?.dispose(); } this.wires = [];
    from?.forEach((j, i) => { if (j === null) return; const a = this.blocks[j].pin.out.position, b = this.blocks[i].pin.in.position, far = Math.abs(i - j) > 1 || i < j, up = far ? 1 : 0.45, w = wire([[a.x, a.y, a.z], [(a.x + b.x) / 2, up, (a.z + b.z) / 2], [b.x, b.y, b.z]], carry[j] ? YELLOW : '#c3cbd3', 0.09); this.root.add(w); this.wires.push(w); });
  }
  tick(dt) { for (const b of this.blocks) { b.pop = Math.max(0, b.pop - dt * 2.6); b.body.scale.y = 1 + 0.45 * Math.sin(b.pop * Math.PI); b.t.position.y = 0.27 + 0.25 * b.body.scale.y; } }
}
// As many FULL blocks as the number has bits.
export class CrowdScene {
  constructor() { this.root = new THREE.Group(); this.floor = -0.55; this.view = { at: [0, 0, 0], size: [9.6, 9], el: 1 }; const plate = box(9.2, 0.5, 8.7, mat('#1d6352', { roughness: 0.55 }), 0.14); plate.position.y = -0.26; this.root.add(plate); this.all = Array.from({ length: 64 }, (_, i) => { const g = new THREE.Group(), t = flat(0.9, 0.45); g.add(box(0.92, 0.36, 0.84, mat('#1c2731', { roughness: 0.35 }), 0.07)); t.position.y = 0.185; sign(t, 'FULL', 72); g.add(t); g.position.set((3.5 - i % 8) * 1.08, 0.18, (3.5 - Math.floor(i / 8)) * 1.02); g.visible = false; this.root.add(g); return { g, s: 0 }; }); this.n = 0; this.t = 0; }
  sync() {} set(n) { if (n < this.n) this.all.forEach((q, i) => { if (i >= n) { q.s = 0; q.g.visible = false; } }); this.n = n; this.tick(0); }
  tick(dt) { this.all.forEach((q, i) => { if (i >= this.n) return; q.s = Math.min(1, q.s + dt * (5 - i / 20)); q.g.visible = q.s > 0.02; q.g.scale.setScalar(Math.max(0.01, q.s)); }); }
}
export function wideStill(stage) { const s = new RowScene(stage, 'FULL', 2), r = add([null, 0, 1, 2], 7, 5); s.show({ tops: [bitsOf(7), bitsOf(5)], out: r.sum, carry: r.carry, from: [null, 0, 1, 2] }); return s; }

export function wideLevel(game, z, done) {
  const pills = document.createElement('div'), pick = document.createElement('div'); pills.className = 'pills'; pick.className = 'turns five';
  const hints = (list, panel) => { let n = 0; return { get text() { return n ? `<b>Hint ${n} of ${list.length}.</b> ${list[n - 1]}` : ''; }, off() { n = 0; }, on() { game.alt('Hint', () => { sound.tick(); n = n % list.length + 1; panel(); }); } }; };
  const face = s => { game.scene(s); game.board = s; };
  // ---- 1: the carries of the ADD ----
  function adder() {
    let from = [null, null, null, null], held = null, ran = false, A = 7, B = 5; pick.hidden = true;
    const scene = new RowScene(game.stage, 'FULL', 2, p => {
      if (game.locked || ran) return; const q = scene.near(p); if (!q) return; H.off();
      if (q.k === 'out') held = held === q.i ? null : q.i; else if (held !== null) { from = from.map((j, i) => (i === q.i ? held : j === held ? null : j)); held = null; } else from = from.map((j, i) => (i === q.i ? null : j)); sound.pluck(3 + q.i * 2); draw();
    });
    const draw = steps => { const r = add(from, A, B, steps); scene.show({ tops: [bitsOf(A), bitsOf(B)], out: r.sum, carry: r.carry, from, held }); panel(r); };
    const H = hints(['It works as it does on paper. When a column makes 2 or more, the carry goes to the next column on the left, which is worth twice as much.', 'Tap the left ball of the block worth 1, and then the blue ball of the block worth 2. Do the same from 2 to 4, and from 4 to 8.'], () => draw());
    function panel(r) {
      const ok = chained(from), want = (A + B) % 16; pills.innerHTML = `<span>${A} + ${B} should be ${want}</span><span class="${r.total === want ? 'ok' : ''}">The answer is ${r.total}</span>`;
      game.say(H.text || (ran ? '<b>15 + 1 gives 0.</b> The carry went through all four blocks. The last one has no neighbor, so its carry falls off. That is why your numbers start again at 0 after 15.' : ok ? '<b>Now the four FULL blocks are one ADD block.</b> Try the longest way a carry can go: 15 + 1.' : held !== null ? '<b>Now tap a blue ball.</b> That is where the carry goes in.' : '<b>This is an ADD, but its carries are not connected.</b> Tap the ball on the left of a block, where its carry comes out. Then tap the blue ball where it must go in.'));
      game.go(ran ? 'Open the BOX' : ok ? 'Add 15 and 1' : 'The carries are missing', ok, ran ? boxes : run); if (ran || ok) game.alt(''); else H.on();
    }
    async function run() { A = 15; B = 1; game.lock(true); for (let s = 1; s <= 4; s++) { const r = add(from, A, B, s); scene.show({ tops: [bitsOf(A), bitsOf(B)], out: r.sum, carry: r.carry, from, held: null }); pills.innerHTML = `<span>15 + 1</span><span>The answer is ${r.total}</span>`; scene.blocks[s - 1].pop = 1; sound.pluck(2 + s * 2); await game.run(0.75, () => {}); if (game.now !== scene) return; } ran = true; game.lock(false); draw(); }
    face(scene); draw(); game.probe = () => ({ part: 1, from, held, ran });
  }
  // ---- 2: one TICK block in the BOX does not hear the clock ----
  function boxes() {
    const DEAF = 3; let next = 12, held = 5, tried = false, fixed = false, note = '', end = false;
    const scene = new RowScene(game.stage, 'TICK', 1, p => { if (game.locked || !tried || fixed) return; const i = scene.blocks.findIndex(b => Math.abs(b.g.position.x - p.x) < 1.05); if (i < 0) return; H.off(); if (i === DEAF) { fixed = true; held = 5; note = ''; sound.pluck(8); scene.blocks[i].pop = 1; } else { note = `<b>The block worth ${2 ** i} did its work.</b> Its bit below is the same as the one above. `; sound.off(); } draw(); });
    const draw = () => { scene.show({ tops: [bitsOf(next)], out: bitsOf(held) }); panel(); }, H = hints(['Compare the four bits above the blocks with the four bits below them. After a tick, they must be the same.', 'It is the block on the left, which is worth 8. Above it stands a 1, but it still holds a 0.'], () => draw());
    function panel() {
      pills.innerHTML = `<span>In front of the BOX: ${next}</span><span class="${tried && held === next ? 'ok' : ''}">Inside the BOX: ${held}</span>`;
      game.say(H.text || (end ? '<b>All four bits changed at the same moment.</b> So the BOX holds one whole number, and it takes over a new one at every tick.' : fixed ? '<b>You repaired it.</b> The BOX holds 5 again, and 12 is waiting in front of it. Let the clock tick once more.' : tried ? `${note || '<b>The BOX should hold 12 now, but it holds 4.</b> '}One TICK block did not hear the clock. Which one? Tap it.` : '<b>This is a BOX: four TICK blocks, and each one remembers one bit.</b> It holds 5, and the number 12 is waiting in front of it. Let the clock tick.'));
      game.go(end ? 'How far do real chips count?' : tried && !fixed ? 'Find the broken block' : 'Tick', end || !tried || fixed, end ? widths : tick); if (tried && !fixed) H.on(); else game.alt('');
    }
    function tick() { held = numberOf(ticked(bitsOf(held), bitsOf(next), fixed ? -1 : DEAF)); scene.blocks.forEach((b, i) => { if (fixed || i !== DEAF) b.pop = 1; }); sound.pluck(6); if (fixed) end = true; tried = true; draw(); }
    face(scene); draw(); game.probe = () => ({ part: 2, held, tried, fixed });
  }
  // ---- 3: how many blocks does a real number need? ----
  const nice = n => (n > 1e18 ? '18 billion billion' : n > 1e9 ? 'about 4.3 billion' : n.toLocaleString('en-US'));
  function widths() {
    let at = 0, w = 4; pick.hidden = false; const scene = new CrowdScene(); face(scene);
    pick.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; w = +b.dataset.w; sound.pluck(1 + WIDTHS.indexOf(w) * 2); scene.set(w); panel(); };
    function panel() {
      const c = COUNTS[at], best = smallest(c.need), ok = w === best; pick.innerHTML = WIDTHS.map(v => `<button data-w="${v}" aria-pressed="${v === w}">${v}</button>`).join(''); pills.innerHTML = `<span>${w} FULL blocks</span><span class="${w >= best ? 'ok' : ''}">Up to ${nice(most(w))}</span>`;
      game.say(ok ? `<b>That is right.</b> ${c.told}` : w > best ? '<b>That works, but it is larger than you need.</b> Try half as many blocks.' : `<b>${c.ask}: how many bits do you need?</b> Your own ADD has 4 bits and stops at 15. With every extra block, it can count twice as far. Choose the smallest size that is enough.`);
      game.go(ok ? (at < COUNTS.length - 1 ? 'Next number' : 'Finish') : w > best ? 'Too large' : 'Not enough', ok, () => { sound.press(); if (at === COUNTS.length - 1) return done(); at++; w = 4; scene.set(w); panel(); }); game.alt('');
    }
    scene.set(w); panel(); game.probe = () => ({ part: 3, at, w });
  }
  game.body(pick, pills); adder();
}
