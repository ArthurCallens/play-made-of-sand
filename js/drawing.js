// The drawing floor: the silicon you paint on, the battery and lamps around it,
// and the electrons that run through whatever shape is there.
import * as THREE from 'three';
import { HUE, mat, metal, jelly, box, cyl, wire, route, Swarm, Stream, Lamp, Phone, Motor } from './kit.js';
import { calm } from './stage.js';
import { padAt, isHole, isInput, cellsOf, around, run, blank } from './floor.js';

const TOP = 0.1, TILE = 0.3, C = h => new THREE.Color(h);
const PAINT = { n: C('#4d82ec'), p: C('#ee7599'), m: C(HUE.brass) };
const INPUT = { A: HUE.a, B: HUE.b };

export class FloorScene {
  constructor(stage, z, on = {}) {
    Object.assign(this, { stage, z, on, w: z.map[0].length, h: z.map.length, now: { A: 0, B: 0, flip: 0 }, floor: -0.55 });
    const { w, h } = this, root = this.root = new THREE.Group(); this.right = w / 2 + (z.lamps.some(l => l.a === '+') ? 2.5 : 1.75);
    const more = z.lamps[0].phone ? 0.75 : z.lamps.some(l => l.a === '+') ? 0.5 : 0.2; this.view = { at: [(this.right + more - w / 2 - 0.55) / 2, 0.1, -0.45], size: [this.right + more + w / 2 + 0.75, h + 2.3], el: 1.16 };
    const plate = box(w + 0.35, 0.5, h + 0.35, mat('#2b3742', { roughness: 0.25, metalness: 0.3 }), 0.14); plate.position.y = TOP - 0.32; root.add(plate);
    const spot = new THREE.InstancedMesh(new THREE.BoxGeometry(0.94, 0.06, 0.94), mat('#8996a3', { roughness: 0.35, metalness: 0.25 }), cellsOf(z)), m4 = new THREE.Matrix4(); let k = 0;
    this.tiles = []; this.pads = [];
    for (let i = 0; i < cellsOf(z); i++) {
      const [x, y] = this.at(i), pad = padAt(z, i);
      if (isHole(z, i)) { const b = box(0.96, 0.5, 0.96, mat('#e9eef2', { roughness: 0.7 }), 0.12); b.position.set(x, TOP + 0.16, y); root.add(b); continue; }
      spot.setMatrixAt(k++, m4.makeTranslation(x, TOP - 0.05, y));
      if (pad) this.pad(i, pad, x, y); this.tiles[i] = this.tile(i, x, y, pad);
    }
    spot.count = k; spot.receiveShadow = true; root.add(spot);
    this.devices(); this.arrows(); this.electrons();
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.3, h + 0.3), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = TOP; root.add(hit);
    if (on.start) stage.pick(hit, this, { down: (_, e) => { this.last = null; this.touch(e, true); }, move: e => this.touch(e, false), up: () => { this.last = null; on.end?.(); } });
  }
  at(i) { return [i % this.w - (this.w - 1) / 2, ((i / this.w) | 0) - (this.h - 1) / 2]; }
  // Fills in the tiles a fast finger skipped, so a line never has holes.
  touch(e, first) {
    const p = this.stage.ground(e, TOP + 0.15); if (!p) return; const c = Math.round(p.x + (this.w - 1) / 2), r = Math.round(p.z + (this.h - 1) / 2);
    if (c < 0 || r < 0 || c >= this.w || r >= this.h) { this.last = null; return; }
    const i = r * this.w + c; if (i === this.last) return;
    if (first) this.on.start(i); else if (this.last === null || this.last === undefined) this.on.over(i);
    else { let x = this.last % this.w, y = (this.last / this.w) | 0; while (x !== c || y !== r) { if (Math.abs(c - x) >= Math.abs(r - y)) x += Math.sign(c - x); else y += Math.sign(r - y); this.on.over(y * this.w + x); } }
    this.last = i;
  }

  tile(i, x, z, pad) {
    const g = new THREE.Group(); g.position.set(x, TOP, z); this.root.add(g);
    const base = new THREE.Mesh(FloorScene.geo ||= Object.assign(box(1, TILE, 1, null, 0.07).geometry, { shared: true }), new THREE.MeshStandardMaterial({ roughness: 0.3 })); base.castShadow = base.receiveShadow = true; base.position.y = TILE / 2; base.visible = false; g.add(base);
    // The gate: a strip of metal on a thin sheet of glass, with an arm to each neighbour.
    const line = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: '#7a3fb0', roughness: 0.3, metalness: 0.35 }); line.visible = false; g.add(line);
    const glass = box(0.62, 0.07, 1.02, jelly('#f3efe0', 0.85), 0.02); glass.position.y = TILE + 0.04; line.add(glass);
    const mid = box(0.44, 0.16, 0.44, pm, 0.05); mid.position.y = TILE + 0.16; line.add(mid);
    const arms = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const s = box(a ? 0.34 : 0.4, 0.15, a ? 0.4 : 0.34, pm, 0.02); s.position.set(a * 0.34, TILE + 0.16, b * 0.34); line.add(s); return { s, a, b }; });
    return { i, x, z, pad, g, base, line, glass, arms, pm, ch: '.', gate: false, pop: 0, rise: 0, color: new THREE.Color('#fff') };
  }
  pad(i, ch, x, z) {
    if (isInput(ch)) {
      const ring = cyl(0.46, 0.16, mat('#1c2731')); ring.position.set(x, TOP + 0.08, z); const cap = cyl(0.36, 0.26, new THREE.MeshStandardMaterial({ color: INPUT[ch], roughness: 0.3, emissive: INPUT[ch], emissiveIntensity: 0 }), 0.33); cap.position.set(x, TOP + 0.34, z);
      this.root.add(ring, cap); this.pads[i] = { ch, cap }; if (this.on.start) this.stage.tag(ch, [x, TOP + 0.5, z], this, 'cap');
      if (this.on.press) { this.stage.pick(cap, this, { down: () => this.on.press(ch) }); this.stage.pick(ring, this, { down: () => this.on.press(ch) }); } return;
    }
    const b = box(0.94, TILE + 0.04, 0.94, metal(), 0.08); b.position.set(x, TOP + TILE / 2, z); this.root.add(b); this.pads[i] = { ch };
    if ('+-XY'.includes(ch) && this.on.start) this.pads[i].tag = this.stage.tag(ch === '-' ? '−' : '+', [x, TOP + TILE, z], this, 'pole');
  }

  // Battery, lamps and the copper between them, laid out like a circuit diagram:
  // the battery at the back, plus on the left, what it drives on the right, minus around the outside.
  devices() {
    const { z, w, h, root } = this, flips = z.map.join('').includes('X'), P = flips ? 'X' : '+', M = flips ? 'Y' : '-', twin = z.lamps.some(l => l.a === P), phone = z.lamps[0].phone;
    const zb = -(h / 2) - 1.2, zi = -(h / 2) - 0.45, end = h / 2 + 0.5, xl = w / 2 + 0.85, xo = this.right, xi = -(w / 2) - 0.45, bx = -0.9;
    const bat = this.battery = new THREE.Group(), red = cyl(0.36, 0.7, mat('#e98436')), body = cyl(0.36, 1.05, mat('#1c2731')), nub = cyl(0.13, 0.14, metal('#c9ccd6')); red.position.y = 0.52; body.position.y = -0.36; nub.position.y = 0.94;
    const lie = new THREE.Group(); lie.add(red, body, nub); lie.rotation.z = Math.PI / 2; bat.add(lie); bat.position.set(bx, 0.1, zb); root.add(bat);
    if (flips && this.on.flip) this.stage.pick(bat, this, { down: () => this.on.flip() });
    const pads = net => [...Array(cellsOf(z)).keys()].filter(i => padAt(z, i) === net), plusEnd = [bx - 0.95, zb], minusEnd = [bx + 0.95, zb]; this.wires = [];
    // cur(state) is the current along the wire, in the direction the points are given.
    const lay = (color, y, pts, cur, lift) => { const p = pts.map((q, i) => [q[0], q[2] ?? (lift?.includes(i) ? 0.5 : y), q[1]]); root.add(wire(p, color, 0.06)); this.wires.push({ cur, path: route(p.map(q => [...q, 0])), s: new Stream(16, 0.03), long: p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[2] - p[i - 1][2]) : 0), 0) }); };
    const RED = '#e4572e', DARK = '#2d3b48', GOLD = '#e7b52c', from = i => s => -(s.pads[i] || 0);
    for (const i of pads(P)) {
      const [px, pz] = this.at(i), c = i % w, r = (i / w) | 0;
      if (c === 0) lay(RED, 0.06, [[px, pz, 0.2], [xi, pz], [xi, zb], plusEnd], from(i));
      else if (r === 0) lay(RED, 0.06, [[px, pz, 0.2], [px, zi], [plusEnd[0], zi], plusEnd], from(i));
      else lay(RED, 0.06, [[px, pz, 0.2], [xl, pz], [xl, zi], [plusEnd[0], zi], plusEnd], from(i));
    }
    for (const i of pads(M)) {
      const [px, pz] = this.at(i); if (i % w === w - 1) lay(DARK, 0, [[px, pz, 0.2], [w / 2 + 0.45, pz], [w / 2 + 0.45, zb], minusEnd], from(i)); else lay(DARK, 0, [[px, pz, 0.2], [px, end], [xo, end], [xo, zb], minusEnd], from(i));
    }
    this.lamps = z.lamps.map(l => {
      const o = l.phone ? new Phone() : l.fan ? new Motor() : new Lamp(0.92), light = s => s.light[l.id]; let x = xl, y;
      if (phone) {
        x = xo; y = 0; const [ax, az] = this.at(pads(l.a)[0]), [kx, kz] = this.at(pads(l.b)[0]);
        lay(GOLD, 0.1, [[ax, az, 0.2], [ax, zi], [w / 2 + 0.05, zi], [w / 2 + 0.85, zi], [xo, zi], [xo, -0.7]], light, [2, 3]); lay('#7b8b9a', 0, [[kx, kz, 0.2], [kx, end], [xo, end], [xo, 0.7]], s => -light(s));
      } else if (l.a === P) { // between plus and the output: shines when the output is low
        const [qx, qz] = this.at(pads(l.b)[0]); y = qz - 1.85; const start = pads(P).some(i => i % w === w - 1 && i >= w) ? this.at(pads(P).find(i => i % w === w - 1))[1] : null;
        if (start === null) lay(RED, 0.06, [[xl, y - 0.25], [xl, zi], [plusEnd[0], zi], plusEnd], s => -light(s)); else lay(RED, 0.06, [[xl, y - 0.25], [xl, start]], s => -light(s));
        lay(GOLD, 0.06, [[xl, y + 0.25], [xl, qz], [qx, qz, 0.2]], light);
      } else {
        const [px, pz] = this.at(pads(l.a)[0]); y = pz; if (twin) x = xl + 0.95; lay(GOLD, 0.06, [[px, pz, 0.2], [x - 0.25, pz]], light); lay(DARK, 0, [[x + 0.25, pz], [xo, pz], [xo, zb], minusEnd], light);
      }
      o.root.position.set(x, l.phone ? -0.2 : -0.1, y); root.add(o.root); const name = twin ? { L: '1', M: '0' }[l.id] : z.lamps.length > 1 ? { L: '1', M: '2' }[l.id] : '';
      const tag = this.on.start && this.stage.tag('', [x + (phone ? 0 : 0.1), 0, y + (phone ? 1.35 : 0.85)], this, 'amp'); return { ...l, o, tag, name };
    });
  }

  // A little arrow on every border between pink and blue: the direction it lets through.
  arrows() {
    const draw = open => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fillStyle = open ? '#0b7a54' : '#14202b'; g.fill(); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(36, 38); g.lineTo(80, 64); g.lineTo(36, 90); g.closePath(); g.fill(); g.beginPath(); g.moveTo(88, 34); g.lineTo(88, 94); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    FloorScene.arrow ||= [draw(false), draw(true)]; this.signs = FloorScene.arrow.map(map => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), 60); m.frustumCulled = false; m.count = 0; m.renderOrder = 4; this.root.add(m); return m; });
  }

  electrons() {
    this.e = new Swarm('e', 220, 0.17); this.o = new Swarm('h', 160, 0.15); this.root.add(this.e.mesh, this.o.mesh);
    this.dots = Array.from({ length: 150 }, () => ({ i: -1, x: 0, z: 0, s: 0, seed: Math.random() * 99 }));
  }

  sync(d) {
    this.d = d; this.state = run(this.z, d, this.now); const s = this.state; this.live = [];
    for (const t of this.tiles) { if (!t) continue; const ch = t.pad ? '.' : d.floor[t.i], gate = d.gate[t.i] === 'g';
      const fresh = t.ch === '.' && ch !== '.'; if (fresh) t.pop = 1; if (gate && !t.gate) t.rise = 1; t.ch = ch; t.gate = gate; t.base.visible = ch !== '.'; t.line.visible = gate;
      if (ch !== '.') {
        // Under a gate the silicon stays the other kind until the gate calls the carriers in.
        const chan = gate && ch !== 'm'; t.color.copy(PAINT[chan && s.off[t.i] ? (ch === 'n' ? 'p' : 'n') : ch]); if (chan) t.color.lerp(C(s.off[t.i] ? '#fff' : ch === 'n' ? '#2fd0ff' : '#ff4f86'), s.off[t.i] ? 0.45 : 0.35);
        t.base.material.metalness = ch === 'm' ? 0.8 : 0; if (fresh) t.base.material.color.copy(t.color); if (!(chan && s.off[t.i])) this.live.push(t.i);
      }
      if (gate) { t.glass.visible = ch !== '.'; t.glass.rotation.y = 0; const wide = d.gate[t.i - 1] === 'g' && t.i % this.w || d.gate[t.i + 1] === 'g' && (t.i + 1) % this.w; t.glass.rotation.y = wide ? Math.PI / 2 : 0; }
      for (const a of t.arms) { const j = t.i + a.a + a.b * this.w, near = around(this.z, t.i).includes(j); a.s.visible = near && (d.gate[j] === 'g' || isInput(padAt(this.z, j))); }
    }
    this.lamps.forEach(l => { const I = s.light[l.id]; l.I = I; l.o.to = Math.min(1, Math.abs(I) / this.z.need) ** 1.6 * (l.phone && I < 0 ? 0.25 : 1); if (!l.tag) return; const want = this.want?.[l.id], short = want && I * want < this.z.need; l.tag.el.textContent = l.name && !short ? `Lamp ${l.name}` : `${l.name ? `Lamp ${l.name}: ` : ''}${Math.abs(I) < 0.005 ? '0' : I.toFixed(2).replace('-', l.phone ? '−' : '')}${short ? ` of ${this.z.need}` : ''} mA`; l.tag.el.className = `tag amp ${want === undefined ? '' : (want ? I * want >= this.z.need : Math.abs(I) <= (this.z.dark ?? this.z.need * 0.1)) ? 'good' : 'bad'}`; });
    const up = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), count = [0, 0];
    for (const b of s.borders) { const k = b.on ? 1 : 0, [ax, az] = this.at(b.p), [cx, cz] = this.at(b.n); if (count[k] < 60) this.signs[k].setMatrixAt(count[k]++, m4.compose(new THREE.Vector3((ax + cx) / 2, TOP + TILE + 0.03, (az + cz) / 2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(cz - az, cx - ax)).multiply(up), one)); }
    this.signs.forEach((m, k) => { m.count = count[k]; m.instanceMatrix.needsUpdate = true; });
    for (const p of this.pads) if (p?.tag && 'XY'.includes(p.ch)) p.tag.el.textContent = (p.ch === 'X') === !this.now.flip ? '+' : '−';
  }
  // How much every tile on the road resists, in blue tiles: blue 1, pink 2.
  numbers(on) {
    for (const t of this.tiles) { if (!t) continue; const here = on && !t.pad && t.ch !== '.' && t.ch !== 'm' && Math.hypot(...this.state.flow[t.i]) > 0.02, r = here && (t.ch === 'p' ? 2 : 1);
      if (here && !t.num) t.num = this.stage.tag('', [t.x - 0.22, TOP + TILE, t.z - 0.24], this, 'ohm'); else if (!here && t.num) { this.stage.untag(t.num); t.num = null; }
      if (here) { t.num.el.textContent = r; t.num.el.classList.toggle('much', r > 1); } }
  }
  set(now, want) { Object.assign(this.now, now); this.want = want; this.sync(this.d || blank(this.z)); }

  tick(dt, t) {
    const s = this.state; if (!s) return;
    for (const k of this.tiles) { if (!k) continue; if (k.pop || k.rise) { this.stage.moving = true; k.pop = calm ? 0 : Math.max(0, k.pop - dt * 6); k.rise = calm ? 0 : Math.max(0, k.rise - dt * 6); k.base.scale.y = 1 - 0.6 * k.pop ** 2; k.base.position.y = TILE / 2 * k.base.scale.y; k.line.scale.y = 1 - 0.3 * k.rise ** 2; } k.base.material.color.lerp(k.color, Math.min(1, dt * 14)); if (k.gate) { const on = this.lineOn?.(k.i); k.pm.emissive.set(on ? INPUT[on] : '#000'); k.pm.emissiveIntensity = on ? 0.75 : 0; } }
    for (const p of this.pads) if (p?.cap) { const on = this.now[p.ch]; p.cap.position.y += (TOP + (on ? 0.22 : 0.34) - p.cap.position.y) * Math.min(1, dt * 18); p.cap.material.emissiveIntensity = on ? 0.5 : 0; }
    this.battery.rotation.y += ((this.now.flip ? Math.PI : 0) - this.battery.rotation.y) * Math.min(1, dt * 9);
    this.e.begin(this.stage.camera); this.o.begin(this.stage.camera);
    // Carriers drift with the current in their own tile: electrons against it, gaps along with it.
    const live = this.live, want = Math.min(this.dots.length, live.length * 4), top = Math.max(0.3, ...live.map(i => Math.hypot(...s.flow[i])));
    const crowd = {}; for (const q of this.dots) if (q.i >= 0) crowd[q.i] = (crowd[q.i] || 0) + 1;
    this.dots.forEach((q, n) => {
      const ok = q.i >= 0 && live.includes(q.i) && !(crowd[q.i] > 6 && crowd[q.i]--); if (n >= want || !ok) { q.s -= dt * 7; if (q.s <= 0) { q.s = 0; if (n < want && live.length) { let few = 99; for (const i of live) { const c = (crowd[i] || 0) + Math.random() * 0.5; if (c < few) { few = c; q.i = i; } } crowd[q.i] = (crowd[q.i] || 0) + 1; const [x, z] = this.at(q.i); q.x = x + (Math.random() - 0.5) * 0.7; q.z = z + (Math.random() - 0.5) * 0.7; } else q.i = -1; } } else q.s = Math.min(1, q.s + dt * 6);
      if (q.i < 0) return;
      const ch = this.d.floor[q.i], hole = ch === 'p', [fx, fz] = s.flow[q.i], [cx, cz] = this.at(q.i), push = (hole ? 1 : -1) * 2.6 / top;
      if (ok) { const vx = fx * push + Math.sin(t * 2 + q.seed) * 0.22, vz = fz * push + Math.cos(t * 1.7 + q.seed * 2) * 0.22; let x = q.x + vx * dt, z = q.z + vz * dt; const c = Math.round(x + (this.w - 1) / 2), r = Math.round(z + (this.h - 1) / 2), j = r * this.w + c, inside = c >= 0 && r >= 0 && c < this.w && r < this.h;
        if (j !== q.i || !inside) { const pad = inside && padAt(this.z, j), same = inside && live.includes(j) && (this.d.floor[j] === 'p') === hole; if (same) { q.i = j; } else if (pad && !isInput(pad) || (inside && live.includes(j))) { q.i = -1; q.s = 0; return; } else { x = q.x; z = q.z; } }
        // Pull gently towards the middle of the lane, so nobody walks on the edge.
        q.x = x + (Math.abs(fz) > Math.abs(fx) ? (cx - x) * dt * 0.5 : 0); q.z = z + (Math.abs(fx) > Math.abs(fz) ? (cz - z) * dt * 0.5 : 0); }
      (hole ? this.o : this.e).add(q.x, TOP + TILE + 0.1, q.z, q.s);
    });
    // Electrons go against the current.
    for (const k of this.wires) { const I = k.cur(s), a = Math.abs(I) / this.z.need; k.s.tick(dt, this.e, I > 0 ? f2(k.path) : k.path, a < 0.04 ? 0 : Math.min(16, k.long * Math.min(1.2, 0.35 + a * 0.5)), 1.5 / Math.max(2, k.long)); }
    this.e.end(); this.o.end();
    for (const l of this.lamps) l.o.tick(dt, t);
  }
}
const f2 = f => s => f(1 - s);
