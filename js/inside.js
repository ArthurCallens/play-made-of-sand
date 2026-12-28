// Inside the parts: a see-through diode and a see-through transistor, big enough
// to watch every electron. Used by the two "inside" levels, and when the player
// looks into a spot of their own drawing.
import * as THREE from 'three';
import { HUE, mat, metal, jelly, slab, box, wire, route, Swarm, Stream, Wander, Lamp, Battery, PushButton } from './kit.js';
import { calm } from './stage.js';
import { sound } from './sound.js';

const ease = (a, b, k, dt) => a + (b - a) * Math.min(1, dt * k), smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

// The foreign atoms in a block. An atom that lost its electron (or took one) shows its charge.
class Ions {
  constructor(color, sign, max = 28) {
    const geo = Ions.ball ||= Object.assign(new THREE.SphereGeometry(0.13, 16, 12), { shared: true });
    this.balls = new THREE.InstancedMesh(geo, mat(color, { roughness: 0.35 }), max); this.max = max;
    const bar = Ions.bar ||= Object.assign(new THREE.BoxGeometry(0.26, 0.075, 0.03), { shared: true }), white = new THREE.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true });
    this.signs = [new THREE.InstancedMesh(bar, white, max)]; if (sign === '+') this.signs.push(new THREE.InstancedMesh(bar, white, max)); this.signs.forEach((s, i) => { s.renderOrder = 6; s.turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), i * Math.PI / 2); });
    this.all = [this.balls, ...this.signs]; this.all.forEach(m => { m.frustumCulled = false; }); this.on = Array(max).fill(0);
    this.at = Array.from({ length: max }, (_, i) => [(i + 0.5) / max, (i * 0.618 + 0.3) % 1, (i * 0.382 + 0.15) % 1]); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
  }
  // near: how charged an atom at x is, 0 to 1.
  put(n, [x0, x1, y0, y1, z0, z1], near, camera, dt) {
    const face = this.balls.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(camera.quaternion), step = this.max / n; let k = 0;
    for (let j = 0; j < n; j++) { const i = Math.min(this.max - 1, Math.floor(j * step)), [a, b, c] = this.at[i], x = x0 + 0.12 + a * (x1 - x0 - 0.24), y = y0 + b * (y1 - y0), z = z0 + c * (z1 - z0);
      this.on[i] = ease(this.on[i], near(x), 7, dt); this.balls.setMatrixAt(k, this.m.makeTranslation(x, y, z)); const s = Math.max(0.001, this.on[i]);
      for (const g of this.signs) g.setMatrixAt(k, this.m.compose(this.v.set(x, y, z), this.q.copy(face).multiply(g.turn), this.s.set(s, s, s))); k++; }
    for (const g of this.all) { g.count = k; g.instanceMatrix.needsUpdate = true; }
  }
}

// ---- diode ----------------------------------------------------------------
// v: volts pushing from pink to blue. Forward is positive.
export class DiodeModel {
  constructor(flash) {
    this.root = new THREE.Group(); this.flash = flash; this.v = 0; this.to = 0; this.apart = 0; this.pd = this.nd = 1; this.wp = this.wn = 0;
    this.P = slab(jelly(HUE.pSoft, 0.5)); this.N = slab(jelly(HUE.nSoft, 0.5)); this.gap = slab(jelly('#fff', 0.4)); this.capL = slab(metal()); this.capR = slab(metal());
    this.ip = new Ions(HUE.p, '-'); this.in = new Ions(HUE.n, '+'); this.e = new Swarm('e', 90, 0.17); this.h = new Swarm('h', 90, 0.16);
    this.we = new Wander(22); this.wh = new Wander(22); this.se = new Stream(14, 0.4); this.sh = new Stream(14, 0.4);
    this.root.add(this.P, this.N, this.gap, this.capL, this.capR, ...this.ip.all, ...this.in.all, this.e.mesh, this.h.mesh);
  }
  tick(dt, t, camera) {
    const L = 3.3, H = 1.5, D = 1.15, A = this.apart, joined = A < 0.02; this.v = ease(this.v, this.to, 5, dt);
    // The empty layer: wider when pulled, thinner with more atoms. Same shape as the real formula.
    const w = joined ? Math.min(2.4, 0.55 * Math.sqrt(Math.max(0.06, (0.7 - this.v) / 0.7))) : 0, share = this.nd / (this.nd + this.pd), size = w * 2 * Math.sqrt((1 / this.nd + 1 / this.pd) / 2);
    this.wp = ease(this.wp, size * share, joined ? 3 : 20, dt); this.wn = ease(this.wn, size * (1 - share), joined ? 3 : 20, dt); const { wp, wn } = this;
    this.P.put(-L - A, -A, 0.1, H, -D, D); this.N.put(A, L + A, 0.1, H, -D, D); this.gap.visible = joined; this.gap.put(-wp, wn, 0.08, H + 0.02, -D - 0.02, D + 0.02);
    this.capL.put(-L - A - 0.22, -L - A, 0.05, H + 0.05, -D - 0.05, D + 0.05); this.capR.put(L + A, L + A + 0.22, 0.05, H + 0.05, -D - 0.05, D + 0.05);
    const box3 = (a, b) => [a, b, 0.3, H - 0.25, -D + 0.2, D - 0.15];
    this.ip.put(this.pd > 1 ? 24 : 12, box3(-L - A, -A), x => (joined && x > -wp ? 1 : 0), camera, dt); this.in.put(this.nd > 1 ? 24 : 12, box3(A, L + A), x => (joined && x < wn ? 1 : 0), camera, dt);
    const go = joined ? Math.min(1, Math.max(0, (this.v - 0.35) / 0.3)) : 0; this.flow = go; this.e.begin(camera); this.h.begin(camera);
    this.we.tick(dt, t, this.e, box3(wn + A + 0.18, L + A - 0.18), (this.nd > 1 ? 20 : 11) - go * 5); this.wh.tick(dt, t, this.h, box3(-L - A + 0.18, -wp - A - 0.18), (this.pd > 1 ? 20 : 11) - go * 5);
    const meet = () => Math.random() < 0.35 && this.flash?.(D);
    this.se.tick(dt, this.e, s => [L - s * L, 0.85, 0, D - 0.3], go * 11, 0.45, meet); this.sh.tick(dt, this.h, s => [-L + s * L, 0.85, 0, D - 0.3], go * 11, 0.45);
    this.e.end(); this.h.end();
  }
}

// The energy an electron needs to be somewhere, drawn as a landscape. Pushing the
// right way flattens the hill. Pulling the other way makes it a cliff.
export class Hill {
  constructor(diode) {
    this.d = diode; this.root = new THREE.Group(); const n = this.n = 56, g = this.geo = new THREE.BufferGeometry(); this.pos = new Float32Array((n + 1) * 4 * 3); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); const ix = [];
    for (let i = 0; i < n; i++) { const a = i * 4, b = a + 4; ix.push(a, b, a + 1, b, b + 1, a + 1, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3); } g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#e9eef2', roughness: 0.7, side: THREE.DoubleSide })); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.root.add(this.mesh);
    this.e = new Swarm('e', 20, 0.19); this.root.add(this.e.mesh); this.p = Array.from({ length: 10 }, (_, i) => this.fresh({ i })); this.high = 0;
  }
  fresh(q) { q.x = 1.4 + Math.random() * 1.8; q.dir = Math.random() < 0.6 ? -1 : 1; q.up = 0.15 + 0.75 * Math.random() ** 2.2; q.s = 0; q.gone = false; return q; }
  at(x) { return this.high * (1 - smooth((x + this.d.wp) / Math.max(0.12, this.d.wp + this.d.wn))); }
  tick(dt, t, camera) {
    const v = this.d.v, base = 0.35; this.high = ease(this.high, this.d.apart > 0.02 ? 0 : v > 0 ? 1.05 - Math.min(1, v / 0.7) * 0.95 : 1.05 + Math.min(1.5, -v * 0.3), 4, dt);
    for (let i = 0; i <= this.n; i++) { const x = -3.3 + 6.6 * i / this.n, y = base + this.at(x), k = i * 12; this.pos.set([x, 0, 0.35, x, y, 0.35, x, y, 0.35, x, y, -0.35], k); } this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
    this.e.begin(camera);
    for (const q of this.p) {
      const left = q.up - this.at(q.x); q.s = ease(q.s, q.gone ? 0 : 1, 6, dt); if (q.gone && q.s < 0.05) this.fresh(q);
      q.x += q.dir * dt * (0.35 + 1.5 * Math.sqrt(Math.max(0, left))); if (left <= 0.02 && q.dir < 0) q.dir = 1; if (q.x > 3.15) { q.x = 3.15; q.dir = -1; q.up = 0.15 + 0.75 * Math.random() ** 2.2; } if (q.x < -3) q.gone = true;
      this.e.add(q.x, base + this.at(q.x) + 0.19, 0.12 * Math.sin(q.i * 2.4), q.s);
    } this.e.end();
  }
}

export class DiodeScene {
  constructor(stage, { circuit = true } = {}) {
    this.stage = stage; this.root = new THREE.Group(); this.circuit = circuit; this.view = circuit ? { at: [0, 0.9, -0.1], size: [8.9, 7.6], el: 0.62, az: 0 } : { at: [0, 1, -0.9], size: [9, 5.8], el: 0.62, az: 0 };
    this.model = new DiodeModel(d => stage.burst([(Math.random() - 0.5) * 0.3, 0.9, (Math.random() - 0.5) * d], '#fff3b0', 3, 0.06, 1.2)); this.hill = new Hill(this.model); this.hill.root.position.set(0, 0, -2.6); this.root.add(this.model.root, this.hill.root); this.flip = 0;
    if (circuit) {
      this.lamp = new Lamp(0.95); this.lamp.root.position.set(1.9, 0, 3.2); this.battery = new Battery(); this.battery.root.position.set(-1.7, 0.45, 3.2);
      this.cables = new THREE.Group(); this.cables.add(wire([[-3.4, 0.75, 0], [-4.05, 0.75, 0], [-4.05, 0.45, 3.2], [-2.5, 0.45, 3.2]], '#e4572e'), wire([[-0.8, 0.45, 3.2], [1.6, 0.2, 3.2]], '#2d3b48'), wire([[2.2, 0.2, 3.2], [4.05, 0.2, 3.2], [4.05, 0.75, 0], [3.4, 0.75, 0]], '#e7b52c'));
      this.swarm = new Swarm('e', 30, 0.16); this.run = new Stream(22, 0.03); this.path = route([[-3.5, 0.9, 0, 0], [-4.05, 0.9, 0, 0], [-4.05, 0.6, 3.2, 0], [-2.5, 0.6, 3.2, 0], [1.9, 0.35, 3.2, 0], [4.05, 0.35, 3.2, 0], [4.05, 0.9, 0, 0], [3.5, 0.9, 0, 0]]); this.root.add(this.lamp.root, this.battery.root, this.cables, this.swarm.mesh); this.live(false);
    }
  }
  live(on) { this.wired = on; for (const o of [this.lamp.root, this.battery.root, this.cables]) o.visible = on; }
  sync() {}
  // From the player's own drawing: volts across the border.
  set({ v }) { this.model.to = v; }
  tick(dt, t) {
    const m = this.model, cam = this.stage.camera; m.tick(dt, t, cam); this.hill.tick(dt, t, cam); if (!this.circuit) return;
    if (this.wired) m.to = this.flip ? -5 : 0.7; this.battery.to = this.flip ? 0 : Math.PI; this.battery.tick(dt); this.lamp.to = this.wired ? m.flow : 0; this.lamp.tick(dt, t);
    this.swarm.begin(cam); this.run.tick(dt, this.swarm, this.path, m.flow * 14, 0.13); this.swarm.end();
  }
}

// ---- transistor -------------------------------------------------------------
// type n: electrons carry, on when the gate is plus. type p: the mirror image.
export class FetModel {
  constructor(type = 'n') {
    const n = this.n = type === 'n', body = n ? HUE.pSoft : HUE.nSoft, isle = n ? HUE.nSoft : HUE.pSoft; this.root = new THREE.Group(); this.on = 0; this.to = 0; this.flow = 0; this.go = 1; this.L = 1; this.W = 1; this.k = { half: 0.8, D: 1.15 };
    this.body = slab(jelly(body, 0.45)); this.left = slab(jelly(isle, 0.62)); this.right = slab(jelly(isle, 0.62)); this.left.renderOrder = this.right.renderOrder = 2; this.body.renderOrder = 1;
    this.glass = slab(new THREE.MeshPhysicalMaterial({ color: '#f3efe0', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.88 })); this.gate = slab(new THREE.MeshStandardMaterial({ color: '#7a3fb0', roughness: 0.32, metalness: 0.25, emissive: '#f08a24', emissiveIntensity: 0 }));
    this.bridge = slab(new THREE.MeshStandardMaterial({ color: n ? '#2f7bff' : '#ff3f7f', emissive: n ? '#1d6bff' : '#ff1f66', emissiveIntensity: 0.6, transparent: true, opacity: 0, depthWrite: false })); this.bridge.castShadow = false; this.bridge.renderOrder = 3;
    this.cl = slab(metal()); this.cr = slab(metal()); this.ib = new Ions(n ? HUE.p : HUE.n, n ? '-' : '+'); this.charge = new Ions('#ffb066', n ? '+' : '-');
    this.c = new Swarm(n ? 'e' : 'h', 110, 0.15); this.o = new Swarm(n ? 'h' : 'e', 40, 0.15); this.wl = new Wander(12, 0.6); this.wr = new Wander(12, 0.6); this.wb = new Wander(12, 0.6); this.pool = new Wander(16, 0.5); this.s = new Stream(26, 0.3);
    this.parts = { left: [this.left], right: [this.right], glass: [this.glass], gate: [this.gate], metal: [this.cl, this.cr] }; this.there = { left: 1, right: 1, glass: 1, gate: 1, metal: 1 }; this.drop = { left: 0, right: 0, glass: 0, gate: 0, metal: 0 };
    this.root.add(this.body, this.left, this.right, this.glass, this.gate, this.bridge, this.cl, this.cr, ...this.ib.all, ...this.charge.signs, this.c.mesh, this.o.mesh);
  }
  tick(dt, t, camera) {
    const X = 3.4, base = 1.75, T = this.there, k = this.k; this.on = ease(this.on, this.to, 7, dt); k.half = ease(k.half, 0.45 + 0.4 * Math.min(4, this.L), 9, dt); k.D = ease(k.D, 0.85 + 0.35 * Math.min(4, this.W), 9, dt); const { half, D } = k, on = this.on;
    for (const p in this.drop) { this.drop[p] = ease(this.drop[p], 0, 6, dt); for (const m of this.parts[p]) m.visible = !!T[p]; } const up = p => this.drop[p] * 3;
    this.body.put(-X, X, 0.05, base, -D, D);
    this.left.put(-X + 0.1, -half, base - 0.62 + up('left'), base + 0.012 + up('left'), -D + 0.02, D + 0.012); this.right.put(half, X - 0.1, base - 0.62 + up('right'), base + 0.012 + up('right'), -D + 0.02, D + 0.012);
    this.glass.put(-half - 0.22, half + 0.22, base + 0.015 + up('glass'), base + 0.17 + up('glass'), -D + 0.05, D - 0.05); const gy = base + 0.18 + up('gate'); this.gate.put(-half - 0.12, half + 0.12, gy, gy + 0.4, -D + 0.14, D - 0.14); this.gate.material.emissiveIntensity = 0.45 * on;
    this.cl.put(-X + 0.2, -X + 0.8, base + 0.01 + up('metal'), base + 0.28 + up('metal'), -D + 0.25, D - 0.25); this.cr.put(X - 0.8, X - 0.2, base + 0.01 + up('metal'), base + 0.28 + up('metal'), -D + 0.25, D - 0.25);
    this.charge.put(Math.round(4 + 2 * this.W), [-half, half, gy + 0.41, gy + 0.42, -D + 0.3, D - 0.2], () => on * 1.2, camera, dt);
    // Pulling carriers to the glass pushes the others down and leaves bare atoms.
    this.ib.put(12, [-X, X, 0.2, base - 0.12, -D + 0.1, D - 0.1], () => 0, camera, dt);
    this.bridge.visible = on > 0.02; this.bridge.material.opacity = 0.55 * on; this.bridge.put(-half - 0.1, half + 0.1, base - 0.06 - 0.2 * on, base + 0.01, -D + 0.05, D + 0.016);
    this.c.begin(camera); this.o.begin(camera); const run = this.flow = on * this.go;
    if (T.left) this.wl.tick(dt, t, this.c, [-X + 0.3, -half - 0.15, base - 0.45 + up('left'), base - 0.12 + up('left'), -D + 0.2, D - 0.15], 9); if (T.right) this.wr.tick(dt, t, this.c, [half + 0.15, X - 0.3, base - 0.45 + up('right'), base - 0.12 + up('right'), -D + 0.2, D - 0.15], 9);
    this.pool.tick(dt, t, this.c, [-half, half, base - 0.2, base - 0.08, -D + 0.2, D - 0.15], on * (6 + 2 * this.L * this.W)); this.wb.tick(dt, t, this.o, [-X + 0.3, X - 0.3, 0.25, base - 0.3 - 0.75 * on, -D + 0.2, D - 0.15], 11);
    this.s.tick(dt, this.c, route([[-X + 0.5, base - 0.05, 0, D - 0.3], [-half - 0.3, base - 0.25, 0, D - 0.25], [half + 0.3, base - 0.15, 0, D - 0.25], [X - 0.5, base - 0.05, 0, D - 0.3]]), run * Math.min(26, 8 + 5 * this.W), 0.42 / Math.sqrt(this.L));
    this.c.end(); this.o.end();
  }
}

export class FetScene {
  constructor(stage, { circuit = true, type = 'n' } = {}) {
    this.stage = stage; this.root = new THREE.Group(); this.circuit = circuit; this.view = circuit ? { at: [0, 0.9, 0.9], size: [9.2, 7], el: 0.55, az: 0.1 } : { at: [0, 1.1, 0], size: [8, 4.6], el: 0.5, az: 0.12 };
    this.model = new FetModel(type); this.root.add(this.model.root); if (!circuit) return;
    this.model.W = 1.6; this.model.k.D = 1.4; this.lamp = new Lamp(0.95); this.lamp.root.position.set(2.2, 0, 3.3); this.battery = new Battery(); this.battery.root.position.set(-0.9, 0.45, 3.3); this.battery.to = this.battery.turn = Math.PI; this.button = new PushButton(HUE.a, 0.5); this.button.root.position.set(-2.9, 0, 3.3);
    const y = 1.95; this.cables = new THREE.Group(); this.cables.add(wire([[2.9, y, 0], [4.2, y, 0], [4.2, 0.2, 3.3], [2.5, 0.2, 3.3]], '#e7b52c'), wire([[1.9, 0.2, 3.3], [0, 0.45, 3.3]], '#e4572e'), wire([[-1.75, 0.45, 3.3], [-1.75, 0.15, 4.4], [-4.2, 0.15, 4.4], [-4.2, y, 0], [-2.9, y, 0]], '#2d3b48'), wire([[-2.9, 0.2, 2.8], [-2.9, 0.2, 2.1], [-2.9, 3.2, 2.1], [0, 3.2, 0], [0, 2.3, 0]], HUE.a, 0.05));
    this.swarm = new Swarm('e', 40, 0.16); this.run = new Stream(24, 0.03); this.path = route([[2.9, y + 0.12, 0, 0], [4.2, y + 0.12, 0, 0], [4.2, 0.35, 3.3, 0], [0, 0.55, 3.3, 0], [-1.75, 0.55, 3.3, 0], [-1.75, 0.3, 4.4, 0], [-4.2, 0.3, 4.4, 0], [-4.2, y + 0.12, 0, 0], [-2.9, y + 0.12, 0, 0]]);
    this.root.add(this.lamp.root, this.battery.root, this.button.root, this.cables, this.swarm.mesh); this.live(false);
  }
  live(on) { for (const o of [this.lamp.root, this.battery.root, this.cables, this.button.root]) o.visible = on; }
  sync() {}
  set({ on, flow, L, W }) { Object.assign(this.model, { to: on ? 1 : 0, go: flow ? 1 : 0, L, W }); }
  press(v) { if (this.model.to === v) return; this.model.to = v; this.button.down = v; v ? sound.press() : sound.off(); this.held?.(v); }
  tick(dt, t) {
    const m = this.model, cam = this.stage.camera; m.tick(dt, t, cam); if (!this.circuit) return; const f = this.cables.visible ? m.flow : 0;
    this.lamp.to = f; this.lamp.tick(dt, t); this.battery.tick(dt); this.button.tick(dt); this.swarm.begin(cam); this.run.tick(dt, this.swarm, this.path, f * 16, 0.1); this.swarm.end();
  }
}

// ---- the two levels -----------------------------------------------------------
export function diodeLevel(game, done) {
  const s = new DiodeScene(game.stage), m = s.model, tags = []; m.apart = 1.05; m.wp = m.wn = 0; s.view = { at: [0, 0.9, -0.3], size: [10.2, 6.4], el: 0.62 }; s.hill.root.visible = false; game.scene(s); game.body(null); game.alt(null);
  const label = (text, at) => tags.push(game.stage.tag(text, at, s, 'note'));
  let going = false; game.say('<b>These are the two crystals from the first level, cut open.</b> The blue one has electrons that can move freely. The pink one has gaps, which are places where an electron is missing. Slide them together and see what happens.');
  const join = () => { if (going) return; going = true; sound.whoosh(); game.go('Push them together', false); const from = m.apart; game.run(0.4, k => { m.apart = from * (1 - k * k); }).then(() => { m.apart = 0; sound.thud(); game.stage.view({ ...s.view, size: [8.2, 6] }); game.stage.shake = calm ? 0 : 0.3; for (const z of [-0.8, 0, 0.8]) game.stage.burst([0, 1, z], '#fff3b0', 12, 0.09, 3.5); setTimeout(layer, 600); }); };
  for (const [o, sign] of [[m.N, -1], [m.P, 1]]) game.stage.pick(o, s, { drag: dx => { if (going) return; m.apart = Math.min(1.05, Math.max(0, 1.05 - dx * sign)); if (m.apart < 0.35) join(); } }); game.go('Push them together', true, join);
  function layer() {
    if (game.now !== s) return; label('empty layer', [0, 1.9, 0.6]);
    game.say('<b>At the border, the electrons fell into the gaps.</b> Now there are no free electrons and no gaps left in the middle. The atoms that stayed behind are charged: + on the blue side and − on the pink side. Together they keep new electrons away.');
    game.go('Show me why', true, () => { sound.press(); tags.forEach(x => game.stage.untag(x)); s.hill.root.visible = true; label('the hill for electrons', [0.9, 2.4, -2.6]); game.say('<b>For an electron, the border feels like a hill.</b> You can see that hill at the back. The electrons run at it, but they do not have enough energy to get over it, so they roll back down.'); game.go('Connect a battery', true, power); });
  }
  function power() {
    sound.press(); tags.forEach(x => game.stage.untag(x)); s.live(true); s.view = { at: [0, 0.9, -0.1], size: [8.9, 7.6], el: 0.62 }; game.stage.view(s.view); game.stage.pick(s.battery.root, s, { tap: turn });
    game.say('<b>Now a battery helps them.</b> Its plus side is connected to pink and its minus side to blue. It pushes the electrons and the gaps towards each other. The hill becomes flat, the electrons get across, and the lamp shines.'); game.go('Turn the battery around', true, turn);
  }
  let turns = 0; function turn() {
    sound.press(); s.flip = s.flip ? 0 : 1; turns++;
    if (s.flip) game.say('<b>Now the battery is the other way around.</b> It pulls the electrons and the gaps away from the border. The empty layer grows, the hill becomes very high, and nothing gets across. This is a diode: electricity can only go through it in one direction.'); else game.say('<b>The current flows again.</b> The crystals and the battery are the same. Only the direction of the battery has changed.');
    game.go('I understand, let me draw one', true, () => { sound.press(); done(); }); game.alt('Turn it', turn);
  }
}

export function fetLevel(game, done) {
  const s = new FetScene(game.stage), m = s.model; for (const k in m.there) m.there[k] = 0; s.view = { at: [0, 1.2, 0], size: [8.4, 4.8], el: 0.5, az: 0.12 }; game.scene(s); game.body(null); game.alt(null);
  const STEPS = [
    [['left', 'right'], '<b>You are going to build a transistor: a switch that works without moving parts.</b> It starts with a block of pink silicon. Pink has gaps, but it has almost no free electrons.', 'Put in two blue parts'],
    [['metal'], '<b>There are free electrons on the left and on the right now, but pink lies between them.</b> There are two borders, and they point in opposite directions. So one of them always blocks, and no current can get from one side to the other.', 'Add metal contacts'],
    [['glass'], '<b>The metal parts are there to connect wires.</b> Now comes the clever part. You cover the pink strip in the middle with a very thin layer of glass. Electrons cannot go through glass.', 'Lay down the glass'],
    [['gate'], '<b>On top of the glass comes the gate.</b> The gate does not touch the silicon. But if you give it an electric charge, the electrons on the other side of the glass can feel it, just like a magnet works through paper.', 'Put the gate on top'],
  ]; let i = 0, ring;
  const spot = { left: [0, 1.8, 0.4], metal: [2.9, 1.9, 0.3], glass: [0, 1.8, 0.4], gate: [0, 2, 0.3] };
  const show = () => { game.stage.untag(ring); if (i === STEPS.length) return power(); const [parts, text, label] = STEPS[i]; ring = game.stage.tag('<i></i>', parts[0] === 'left' ? [2, 1.8, 0.4] : spot[parts[0]], s, 'ring'); game.say(text); game.go(label, true, put); };
  const put = () => { if (i >= STEPS.length) return; for (const p of STEPS[i][0]) { m.there[p] = 1; m.drop[p] = calm ? 0 : 1; } sound.thud(); i++; show(); };
  game.stage.pick(m.body, s, { tap: put }); show();
  function power() {
    s.live(true); s.view = { at: [0, 0.9, 0.9], size: [10.2, 7], el: 0.55, az: 0.1 }; game.stage.view(s.view); for (const o of [m.gate, s.button.root]) game.stage.pick(o, s, { down: () => s.press(1), up: () => s.press(0) });
    game.say('<b>There is a battery and a lamp now, but the lamp stays dark.</b> The pink strip still blocks the way. Hold the orange button down. It connects the gate to plus.'); ring = game.stage.tag('<i></i>', [-2.9, 0.6, 3.3], s, 'ring');
    const b = document.createElement('button'); b.className = 'soft hold'; b.textContent = 'Hold the button'; const off = () => { b.classList.remove('held'); s.press(0); }; b.onpointerdown = e => { b.setPointerCapture?.(e.pointerId); b.classList.add('held'); s.press(1); }; b.onpointerup = b.onpointercancel = off; b.onkeydown = e => { if ([' ', 'Enter'].includes(e.key)) s.press(1); }; b.onkeyup = off; b.onblur = off; game.body(b); game.go('Try it first', false);
    s.held = v => { game.stage.untag(ring); if (v) game.say('<b>The switch is on.</b> The plus charge on the gate attracts electrons, and they gather right under the glass. Together they form a bridge between the two blue parts, so the current can flow.'); else { game.say('<b>The switch is off again.</b> Without the charge on the gate, the electrons drift away and the bridge is gone. A tiny charge on the gate controls the whole current. That is all a transistor does.'); game.go('I understand, let me draw one', true, () => { sound.press(); done(); }); } };
  }
}
