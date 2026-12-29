// The board of the logic chapter: buttons on the left, lamps on the right, room
// for blocks in between, and wires that light up when they carry a 1.
import * as THREE from 'three';
import { HUE, mat, metal, box, route, Swarm, Stream, Lamp, PushButton, fuse } from './kit.js';
import { COLS, ROWS, CELLS, BLOCKS, settle, step } from './logic.js';
import { SHAPE } from './symbols.js';
import { print } from './chip.js';
import { CH, CW, DX, DZ, EDGE, pinPlaces, spread, wiring } from './route.js';
import { calm } from './stage.js';

// Wires that run sideways lie a little lower than the ones that run up and down, so a crossing looks like a bridge.
const TOP = 0.1, Y = 0.3, LOW = 0.17, HIGH = 0.29, R = 0.052, sizes = b => [BLOCKS[b].in.length, BLOCKS[b].out.length];
// Every wire has a color of its own, so the eye can follow it. It is bright while it carries a 1 (or a number that is not 0), and dull while it carries a 0.
const NETS = ['#7cc4ff', '#ffa14d', '#f4f6f8', '#ff8fb3', '#c4a8ff', '#ffe066', '#7df0dd', '#ff7d6b'], DULL = '#1d5a4b';
const HUES = [HUE.a, HUE.b, HUE.c, '#d1487a', '#4d82ec', '#b98a1e'];
const PACK = '#1c2731', BODY = { nand: '#5a4a9c', inv: '#b9543f', and: '#2f69b8', or: '#1f7f78', xor: '#a8447a', half: '#94702a', full: '#94602f', mux: '#4a5a96', mem: '#1f7f78', flip: '#a93c38', zero: '#5a6875', one: '#5a6875', box: '#a93c38', plus: '#94602f', inv4: '#b9543f', pick: '#4a5a96', alu: '#94602f', reg: '#a93c38', pc: '#2f69b8', decode: '#5a4a9c', rom: '#3a7350', duo: '#1f7f78', ram: '#1f7f78', more: '#5a4a9c', regs: '#a93c38', orders: '#3a7350', cmp: '#2f69b8', less: '#2f69b8', mul: '#94602f', cap: '#1f7f78', pages: '#3a7350' };

// The top of a block, printed like a real chip package: a colored window with the
// symbol, and the name below it. A NAND shows the very drawing the player made.
function face(block, own) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 232; const g = c.getContext('2d'); g.fillStyle = PACK; g.fillRect(0, 0, 256, 232);
  g.fillStyle = BODY[block]; g.beginPath(); g.roundRect(14, 12, 228, 146, 14); g.fill();
  if (own) { g.imageSmoothingEnabled = true; const s = Math.min(150 / own.width, 126 / own.height); g.drawImage(own, 128 - own.width * s / 2, 85 - own.height * s / 2, own.width * s, own.height * s); }
  else { const s = SHAPE[block]; g.save(); g.translate(28, 25); g.scale(2, 2); g.strokeStyle = '#fff'; g.fillStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3.5; g.lineJoin = 'round'; g.stroke(new Path2D(s.d)); g.fill(new Path2D(s.d)); if (s.ring) { g.beginPath(); g.arc(s.ring, 30, 5, 0, 7); g.stroke(); } if (s.t) { g.fillStyle = '#fff'; g.font = '750 34px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(s.t, 50, 42); } g.restore(); }
  // Three letters stand at the left edge of a block with three inputs, so its name moves to the right.
  const { name, in: pins } = BLOCKS[block], left = pins.length > 2 && pins[2] ? 60 : 8; g.fillStyle = '#fff'; g.textAlign = 'center'; for (let px = 50; ; px -= 2) { g.font = `750 ${px}px Archivo, sans-serif`; if (px < 24 || g.measureText(name).width <= 248 - left) break; } g.fillText(name, (left + 248) / 2, 210);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Shows a number, for circuits whose answer is more than a 1 or a 0.
class Screen {
  constructor() {
    this.root = new THREE.Group(); const c = this.c = document.createElement('canvas'); c.width = 192; c.height = 144; this.map = new THREE.CanvasTexture(c); this.map.colorSpace = THREE.SRGBColorSpace;
    const b = box(1.35, 0.4, 1.1, mat('#1c2731', { roughness: 0.3 }), 0.1); b.position.y = 0.25; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.87), new THREE.MeshBasicMaterial({ map: this.map })); f.rotation.x = -Math.PI / 2; f.position.y = 0.46; this.root.add(b, f); this.show(0);
  }
  show(n) { if (n === this.n) return; this.n = n; const g = this.c.getContext('2d'); g.fillStyle = '#10261c'; g.fillRect(0, 0, 192, 144); g.fillStyle = '#7dffb8'; g.font = '750 112px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(n, 96, 112); this.map.needsUpdate = true; }
  tick() {}
}

// The small shapes that every board uses. They are made once and never thrown away.
let SHAPES; const shapes = () => { const keep = g => Object.assign(g, { shared: true }); return { pinGeo: keep(new THREE.SphereGeometry(0.17, 18, 12)), rod: keep(new THREE.CylinderGeometry(R, R, 1, 10)), knee: keep(new THREE.SphereGeometry(R * 1.02, 10, 8)), joint: keep(new THREE.SphereGeometry(0.115, 14, 10)) }; };
export class BoardScene {
  constructor(stage, lv, { on = {}, own = null } = {}) {
    Object.assign(this, { stage, lv, on, now: {}, v: {}, floor: -0.55 }); this.own = own && print(own.z, own.d).image; const root = this.root = new THREE.Group();
    this.view = { at: [0, 0, -0.1], size: [12.9, 9.6], el: 1.2 };
    const plate = box(11.7, 0.5, 8.5, mat('#1d6352', { roughness: 0.55 }), 0.16); plate.position.y = TOP - 0.3; root.add(plate);
    const base = new THREE.Group(); root.add(base);
    this.cells = Array.from({ length: CELLS }, (_, c) => { const x = (c % COLS - 1) * DX, z = (((c / COLS) | 0) - (ROWS - 1) / 2) * DZ, pad = box(CW, 0.03, CH, mat('#287561', { roughness: 0.6 }), 0.01), edge = box(CW + 0.09, 0.02, CH + 0.09, mat('#a9cfc3', { roughness: 0.7 }), 0.01); pad.position.set(x, TOP - 0.035, z); edge.position.set(x, TOP - 0.045, z); base.add(pad, edge); return { c, x, z, pad: base, edge: base, block: '', g: null, pop: 0 }; }); fuse(base); this.faces = {};
    const tag = (t, at, cls) => on.start && stage.tag(t, at, this, cls);
    this.inputs = spread(lv.in.length, Math.min(2.4, 6.4 / Math.max(1, lv.in.length - 1))).map((z, i) => { const k = lv.in[i], b = new PushButton(HUES[i], 0.42); b.root.position.set(-EDGE, TOP - 0.05, z); root.add(b.root); tag(k, [-EDGE, 0.55, z], `cap mid${k.length > 2 ? ' long' : ''}`); return { k, z, b }; });
    this.outputs = spread(lv.out.length, lv.out.length > 3 ? 2.05 : 2.5).map((z, i) => { const k = lv.out[i], o = lv.num ? new Screen() : new Lamp(0.8); o.root.position.set(EDGE + 0.05, TOP - 0.05, z); root.add(o.root); if (lv.out.length > 1) tag(!lv.num && k.length < 3 ? `Lamp ${k}` : k, [EDGE + 0.05, 0.1, z + 0.85], 'worth'); return { k, z, o }; });
    Object.assign(this, SHAPES ||= shapes()); this.mats = { 1: new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#ffab00', emissiveIntensity: 0.75, roughness: 0.4 }), 0: new THREE.MeshStandardMaterial({ color: '#0c2423', roughness: 0.5 }), dim: new THREE.MeshStandardMaterial({ color: '#3b7d6d', roughness: 0.9 }) }; this.nets = []; this.inks = NETS.map(c => [new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(new THREE.Color(DULL), 0.66), roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, emissive: c, emissiveIntensity: 0.28 })]);
    this.toPrint = (on.start && lv.use || []).filter(b => SHAPE[b] || (b === 'nand' && this.own)); if (this.toPrint.length) { const g = this.pack(this.toPrint[0]); g.scale.setScalar(0.01); g.position.y = TOP - 0.4; root.add(g); } // A tiny one inside the board, so the graphics chip has already seen a block when you place the first one.
    this.pins = new Map(); this.wires = []; this.dots = new Swarm('e', 160, 0.115); root.add(this.dots.mesh); this.layer = new THREE.Group(); root.add(this.layer); this.key = '';
    const hit = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.2, 9.4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = TOP; root.add(hit);
    if (on.start) stage.pick(hit, this, { down: (_, e) => { const p = this.point(e); if (p) on.start(p); }, move: e => { const p = this.point(e); if (p) on.move(p); }, up: () => on.end() });
  }
  point(e) { const p = this.stage.ground(e, Y); return p && { x: p.x, z: p.z }; }
  pinAt(id) { return pinPlaces(this.lv, this.d, sizes)[id] || null; }
  // The pin a finger means: the nearest one, of the kind asked for.
  near(p, src, reach = 0.75) { let best = null, far = reach; for (const [id, q] of this.pins) { if (src !== undefined && q.src !== src) continue; const d = Math.hypot(q.x - p.x, (q.z - p.z) * 1.15); if (d < far) { far = d; best = id; } } return best; }
  cellAt(p) { return this.cells.find(c => Math.abs(c.x - p.x) < CW / 2 + 0.12 && Math.abs(c.z - p.z) < CH / 2 + 0.12) || null; }
  inputAt(p) { return this.inputs.find(i => Math.hypot(p.x + EDGE, p.z - i.z) < 0.62)?.k; }
  outputAt(p) { return this.outputs.find(o => Math.hypot(p.x - EDGE, p.z - o.z) < 0.9)?.k; }

  sync(d) {
    this.d = d; const shape = JSON.stringify(d);
    if (shape !== this.key) {
      this.key = shape; for (const c of this.cells) if (c.block !== d.chips[c.c]) this.chip(c, d.chips[c.c]);
      for (const q of this.pins.values()) this.root.remove(q.m); this.pins.clear();
      const ids = [...this.lv.in, ...this.lv.out, ...d.chips.flatMap((b, c) => (b ? [...BLOCKS[b].in.map((_, i) => `${c}.${i}`), ...BLOCKS[b].out.map((_, i) => `${c}:${i}`)] : []))];
      const places = pinPlaces(this.lv, d, sizes); for (const id of ids) { const q = places[id], m = new THREE.Mesh(this.pinGeo, this.mats[0]); m.position.set(q.x, Y, q.z); m.castShadow = true; this.root.add(m); this.pins.set(id, { ...q, m }); }
      for (const n of this.nets) for (const m of n.g.children) if (!m.geometry.shared) m.geometry.dispose(); this.layer.clear(); this.wires = []; this.focus = null;
      // A wire keeps its color while the player changes other wires.
      const nets = wiring(this.lv, d, sizes), old = this.colors || {}, used = new Set(nets.map(n => old[n.from]).filter(c => c !== undefined)); this.colors = {}; for (const n of nets) { let c = old[n.from]; if (c === undefined) { c = NETS.findIndex((_, i) => !used.has(i)); if (c < 0) c = Object.keys(this.colors).length % NETS.length; used.add(c); } this.colors[n.from] = c; }
      this.nets = nets.map(n => { const g = this.draw(n); this.layer.add(g); n.to.forEach((to, i) => { const pts = n.paths[i].map(([x, z]) => [x, HIGH + 0.1, z, 0]); this.wires.push({ from: n.from, to, s: new Stream(7, 0.02), path: route(pts), long: pts.reduce((s, p, k) => (k ? s + Math.hypot(p[0] - pts[k - 1][0], p[2] - pts[k - 1][2]) : 0), 0) }); }); return { ...n, g }; }); this.labels();
    }
    this.paint();
  }
  // One net: straight pieces with round corners, and a dot where the wire splits.
  draw(n) {
    const g = new THREE.Group(), add = (geo, x, y, z) => { const m = new THREE.Mesh(geo, this.mats[0]); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    for (const [a, b, c, d] of n.segs) { const flat = Math.abs(b - d) < 1e-6, y = flat ? LOW : HIGH, m = add(this.rod, (a + c) / 2, y, (b + d) / 2); m.scale.y = Math.hypot(c - a, d - b) || 1e-3; flat ? (m.rotation.z = Math.PI / 2) : (m.rotation.x = Math.PI / 2); for (const [x, z] of [[a, b], [c, d]]) { add(this.knee, x, LOW, z); add(this.knee, x, HIGH, z); const up = add(this.rod, x, (LOW + HIGH) / 2, z); up.scale.y = HIGH - LOW; } }
    for (const [x, z] of n.dots) add(this.joint, x, (LOW + HIGH) / 2 + 0.02, z); return fuse(g);
  }
  // Shows only the wires of one block or one pin, and turns the others grey. Nothing shows them all again.
  trace(id) {
    if (!id) this.focus = null; else { const c = id.split(/[:.]/)[0], pin = /[:.]/.test(id) || this.pins.has(id); this.focus = new Set(this.nets.filter(n => (pin ? n.from === id || n.to.includes(id) : n.from.startsWith(`${c}:`) || n.to.some(t => t.startsWith(`${c}.`)))).map(n => n.from)); if (!this.focus.size) this.focus = null; }
    this.paint();
  }
  top(block) { return this.faces[block] ||= new THREE.MeshStandardMaterial({ map: face(block, block === 'nand' ? this.own : null), roughness: 0.45 }); }
  // Also the prints of blocks that were never placed.
  free() { for (const m of Object.values(this.faces)) m.map.dispose(); }
  // One block with its legs, without a place yet.
  pack(block) {
    const g = new THREE.Group(), leg = metal('#c3cbd3'), b = box(CW, 0.42, CH, mat(PACK, { roughness: 0.5 }), 0.06), top = new THREE.Mesh(new THREE.PlaneGeometry(CW * 0.9, CH * 0.88), this.top(block)); b.position.y = 0.21; top.rotation.x = -Math.PI / 2; top.position.y = 0.425; g.add(b, top); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { const l = box(0.12, 0.1, 0.2, leg, 0.02); l.position.set((i - 2) * 0.28, 0.08, e * (CH / 2 + 0.06)); g.add(l); } fuse(g); return g;
  }
  chip(c, block) {
    if (c.g) { this.root.remove(c.g); c.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); c.g = null; } c.block = block; if (!block) return;
    const g = c.g = this.pack(block);
    g.position.set(c.x, TOP - 0.02, c.z); c.pop = 1; this.root.add(g);
  }
  labels() {
    for (const v of this.vals || []) this.stage.untag(v.t); this.vals = [];
    if (this.lv.num && this.on.start) for (const [id, q] of this.pins) if (q.src && !this.lv.bits?.includes(id) && !['zero', 'decode', 'more'].includes(this.d.chips[+id.split(':')[0]])) this.vals.push({ id, t: this.stage.tag('0', [q.x + 0.3, 0.6, q.z - 0.06], this, 'val') });
    for (const c of this.cells) { for (const t of c.tags || []) this.stage.untag(t); c.tags = []; if (!c.block || !this.on.start) continue; const b = BLOCKS[c.block];
      b.in.forEach((t, i) => { if (t) { const q = this.pinAt(`${c.c}.${i}`); c.tags.push(this.stage.tag(t, [q.x + 0.3, 0.55, q.z], this, 'pin')); } }); b.out.forEach((t, i) => { if (t) { const q = this.pinAt(`${c.c}:${i}`); c.tags.push(this.stage.tag(t, [q.x - 0.3, 0.55, q.z], this, 'pin')); } }); }
  }
  // go: let the clock tick, in a level that has one.
  state(now, was, go = true) { this.now = now; const s = (go ? step : settle)(this.lv, this.d, now, was); this.v = s.v; this.out = s.out; this.calm = s.calm; this.paint(); return s; }
  // veil: cells whose answer the player may not see yet.
  veiled(id) { return !!id && id.includes(':') && !!this.veil?.has(+id.split(':')[0]); }
  paint() {
    const val = id => (this.veiled(id) ? 0 : this.v[id]);
    const ink = src => this.inks[this.colors?.[src] ?? 0][val(src) ? 1 : 0];
    for (const w of this.wires) w.on = val(w.from) && (!this.focus || this.focus.has(w.from)) ? 1 : 0;
    for (const n of this.nets) { const m = !this.focus ? ink(n.from) : this.focus.has(n.from) ? this.inks[this.colors[n.from]][1] : this.mats.dim; if (n.m !== m) { n.m = m; for (const o of n.g.children) o.material = m; } }
    for (const [id, q] of this.pins) { const src = q.src ? id : this.d.wires[id], on = val(src); q.m.material = this.colors?.[src] !== undefined ? ink(src) : on ? this.mats[1] : q.src ? this.mats[0] : this.bare ||= new THREE.MeshStandardMaterial({ color: '#eef2f5', roughness: 0.4 }); }
    for (const i of this.inputs) i.b.down = this.now[i.k] || 0; for (const o of this.outputs) o.o.show ? o.o.show(this.out?.[o.k] || 0) : o.o.to = this.out?.[o.k] ? 1 : 0;
    for (const v of this.vals || []) v.t.el.textContent = this.veiled(v.id) ? '?' : this.v[v.id] || 0;
  }
  // The wire under the finger, before it is let go.
  rubber(a, p) {
    if (this.band) { this.root.remove(this.band); this.band.geometry.dispose(); this.band = null; } if (!a) return; const q = this.pins.get(a); if (!q || Math.hypot(p.x - q.x, p.z - q.z) < 0.1) return;
    this.band = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(q.x, 0.62, q.z), new THREE.Vector3(p.x, 0.62, p.z)), 1, 0.09, 8), this.bandMat ||= new THREE.MeshBasicMaterial({ color: '#fff' })); this.root.add(this.band);
  }
  glow(src) { this.want = src; }
  tick(dt, t) {
    for (const c of this.cells) if (c.g) { if (c.pop) { this.stage.moving = true; c.pop = calm ? 0 : Math.max(0, c.pop - dt * 6); c.g.scale.setScalar(1 - 0.16 * c.pop ** 2); } }
    // Print the blocks of this level beforehand, one per picture, so the first one does not hold up the game.
    if (this.toPrint.length) this.stage.renderer.initTexture(this.top(this.toPrint.shift()).map);
    for (const i of this.inputs) i.b.tick(dt); for (const o of this.outputs) o.o.tick(dt, t);
    for (const q of this.pins.values()) { const s = this.want !== undefined && q.src === this.want ? 1.35 + (calm ? 0 : 0.2 * Math.sin(t * 7)) : 1; q.m.scale.setScalar(s); }
    this.dots.begin(this.stage.camera); for (const w of this.wires) w.s.tick(dt, this.dots, w.path, w.on ? Math.min(7, w.long * 0.8) : 0, 1.5 / Math.max(1.5, w.long)); this.dots.end();
  }
}
