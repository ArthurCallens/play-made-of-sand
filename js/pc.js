// The player's own computer on a desk. Every course that is finished puts a real part in it.
// Parts that are not there yet are made of glass, so you can see where they will go.
import * as THREE from 'three';
import { HUE, fuse, loose, Motor, Phone, PushButton, Swarm, Stream, box, cyl, jelly, mat, metal, route, wire } from './kit.js';
import { calm } from './stage.js';

const DARK = '#1c2731', GREEN = '#1d6352', B = [-2.1, 1.5]; // B: the middle of the motherboard
const glass = () => jelly('#ffffff', 0.32);
// The names on the desk, and where they stand.
export const SPOTS = { board: ['Motherboard', [-4.6, 0.7, 3.5]], cpu: ['CPU', [-3.1, 1.25, 0.6]], ram: ['RAM', [-1, 1.55, 0.2]], ssd: ['SSD', [-3.4, 0.7, 2.75]], gpu: ['GPU', [-0.7, 1.75, 2.9]], modern: ['Phone', [4.9, 1.1, 1.1]], soft: ['Software', [0.3, 4.3, -2.6]], all: ['Power', [2.1, 1.2, 3.3]] };

export class DeskScene {
  // part: how much of every course is done, from 0 to 1. names: show the names of the parts.
  constructor(stage, part = {}, { names = false, press = null, land = [], gold = false } = {}) {
    Object.assign(this, { stage, part, gold, on: 0, mode: 'off', time: 0, fall: {} }); this.floor = -0.3; const root = this.root = new THREE.Group(); this.groups = {};
    this.view = { at: [0.1, 0.9, 0.2], size: [12.4, 8.4], el: 0.72, az: -0.12 };
    const desk = box(13, 0.3, 9, mat('#c9a777', { roughness: 0.7 }), 0.14); desk.position.y = -0.15; root.add(desk);
    this.monitor(); this.keyboard(); this.mainboard(); this.cpu(); this.ram(); this.ssd(); this.gpu(); for (const id in this.groups) fuse(this.groups[id]); this.phone();
    // The power button, and the wires that connect everything once the last course is done.
    const b = this.button = new PushButton(this.has('all') ? HUE.b : '#8f9ca8', 0.42); b.root.position.set(2.1, 0, 3.3); root.add(b.root);
    if (this.has('all')) { const p = [[1.1, 0.1, 2], [2.1, 0.1, 2], [2.1, 0.1, 2.9]], q = [[1.1, 0.1, 0.4], [1.7, 0.1, 0.4], [1.7, 0.1, -2.4]], k = [[1.1, 0.1, 1.3], [3, 0.1, 1.3]]; for (const l of [p, q, k]) root.add(wire(l, '#2b3844', 0.07)); this.flow = [p, q, k].map(l => route(l.map(([x, , z]) => [x, 0.24, z, 0]))); this.dots = new Swarm('e', 60, 0.1); this.streams = this.flow.map(() => new Stream(6, 0.03)); root.add(this.dots.mesh); }
    if (names) for (const [id, [name, at]] of Object.entries(SPOTS)) { const p = part[id] || 0; stage.tag(`${name}${p >= 1 ? ' ✓' : ` ${Math.floor(p * 100)}%`}`, at, this, `spot ${p >= 1 ? 'full' : ''}`); }
    if (press) stage.pick(b.root, this, { tap: () => press() }); for (const id of land) if (this.groups[id]) this.fall[id] = 1.4 + Math.random() * 0.5;
    this.draw();
  }
  has(id) { return (this.part[id] || 0) >= 1; }
  group(id) { const g = new THREE.Group(); this.groups[id] = g; this.root.add(g); return g; }
  // A body is glass until the course has begun. After that, its small chips appear one by one.
  body(id, material) { return (this.part[id] || 0) > 0 ? material : (this.see ||= glass()); }
  bits(id, g, places, make) { const n = Math.ceil((this.part[id] || 0) * places.length - 1e-6); places.slice(0, n).forEach((p, i) => { const m = make(i); m.position.set(...p); g.add(m); }); }

  mainboard() {
    const g = this.group('board'), p = box(6.4, 0.16, 4.6, this.body('board', mat(GREEN, { roughness: 0.55 })), 0.06); p.position.set(B[0], 0.12, B[1]); g.add(p); if (!this.part.board) return;
    const gold = metal(), at = []; for (let i = 0; i < 14; i++) at.push([B[0] - 2.9 + (i % 7) * 0.32, 0.22, B[1] + (i < 7 ? -2.05 : 2.05)]);
    this.bits('board', g, at, () => box(0.18, 0.06, 0.3, gold, 0.02));
    for (const [x, z, w, d] of [[-3.1, 0.6, 1.9, 1.9], [-1, 0.6, 1, 2.6], [-0.7, 2.9, 3.2, 0.3], [-3.6, 2.8, 2.3, 0.8]]) { const s = box(w, 0.05, d, mat('#2b7d69', { roughness: 0.6 }), 0.02); s.position.set(x, 0.21, z); g.add(s); }
    if (this.has('board')) { this.fan = new Motor(); this.fan.root.scale.setScalar(0.62); this.fan.root.position.set(0.55, 0.2, 0.1); g.add(loose(this.fan.root)); }
  }
  cpu() {
    const g = this.group('cpu'), p = box(1.5, 0.14, 1.5, this.body('cpu', this.gold ? metal('#f0bb35') : mat(DARK)), 0.04); p.position.set(-3.1, 0.3, 0.6); if (this.gold) p.scale.set(1.24, 1.2, 1.24); g.add(p); if (!this.part.cpu) return;
    const at = Array.from({ length: 16 }, (_, i) => [-3.1 + (i % 4 - 1.5) * 0.31, 0.41, 0.6 + ((i >> 2) - 1.5) * 0.31]); this.lit = new THREE.MeshStandardMaterial({ color: '#f29a38', emissive: '#ff9a2e', emissiveIntensity: 0, roughness: 0.4 }); this.bits('cpu', g, at, () => box(0.26, 0.1, 0.26, this.lit, 0.03));
  }
  ram() { const g = this.group('ram'), m = this.body('ram', mat('#1f7f78')); for (const x of [-1.25, -0.75]) { const p = box(0.12, 0.85, 2.5, m, 0.03); p.position.set(x, 0.64, 0.6); g.add(p); } this.bits('ram', g, Array.from({ length: 8 }, (_, i) => [(i < 4 ? -1.25 : -0.75) - 0.09, 0.72, 0.6 + (i % 4 - 1.5) * 0.58]), () => box(0.08, 0.42, 0.42, mat(DARK), 0.02)); }
  ssd() { const g = this.group('ssd'), p = box(2.1, 0.1, 0.62, this.body('ssd', mat('#5a4a9c')), 0.03); p.position.set(-3.6, 0.29, 2.8); g.add(p); this.bits('ssd', g, [0, 1, 2, 3].map(i => [-4.35 + i * 0.5, 0.38, 2.8]), () => box(0.4, 0.1, 0.42, mat(DARK), 0.02)); }
  gpu() {
    const g = this.group('gpu'), p = box(3.3, 1.05, 0.34, this.body('gpu', mat('#c9486f')), 0.06); p.position.set(-0.7, 0.78, 2.9); g.add(p); this.wheels = [];
    this.bits('gpu', g, [[-1.65, 0.8, 3.09], [-0.7, 0.8, 3.09], [0.25, 0.8, 3.09]], () => { const w = new THREE.Group(), r = cyl(0.4, 0.06, mat(DARK)); r.rotation.x = Math.PI / 2; w.add(r); for (let i = 0; i < 5; i++) { const b = box(0.12, 0.34, 0.04, mat('#e9eef2'), 0.01), a = new THREE.Group(); b.position.y = 0.2; a.rotation.z = i * 1.257; a.add(b); a.position.z = 0.05; w.add(a); } this.wheels.push(w); return loose(fuse(w)); });
  }
  phone() { const g = this.group('modern'); if (this.part.modern) { const p = this.mobile = new Phone(); p.root.position.set(4.9, -0.42, 1.1); p.root.rotation.y = -0.25; g.add(p.root); if (!this.has('modern')) p.root.scale.setScalar(0.7 + 0.3 * this.part.modern); } else { const p = box(1, 0.2, 1.7, glass(), 0.09); p.position.set(4.9, 0.12, 1.1); p.rotation.y = -0.25; g.add(p); } }
  keyboard() { const g = new THREE.Group(), p = box(2.9, 0.16, 1.1, mat('#e9eef2'), 0.06); p.position.set(4.5, 0.1, 3.1); g.add(p); const k = mat('#c3cdd6'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const c = box(0.24, 0.08, 0.24, k, 0.03); c.position.set(4.5 + (i - 4) * 0.3, 0.21, 3.1 + (r - 1) * 0.31); g.add(c); } this.root.add(fuse(g)); }
  monitor() {
    const g = new THREE.Group(), back = box(6.2, 3.7, 0.22, mat(DARK, { roughness: 0.4 }), 0.1), foot = box(2, 0.12, 1.1, mat('#2b3844'), 0.05), neck = box(0.4, 1, 0.25, mat('#2b3844'), 0.05); back.position.y = 2.6; foot.position.y = 0.06; neck.position.set(0, 0.55, -0.1); g.add(back, foot, neck);
    const c = this.c = document.createElement('canvas'); c.width = 768; c.height = 448; this.map = new THREE.CanvasTexture(c); this.map.colorSpace = THREE.SRGBColorSpace; this.map.anisotropy = 8;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(5.86, 3.42), new THREE.MeshBasicMaterial({ map: this.map })); s.position.set(0, 2.6, 0.12); this.glassy = loose(s); g.add(s); g.position.set(0.3, 0, -2.6); g.rotation.x = -0.05; this.root.add(g);
  }
  // mode: off, text (lines), or desktop (lines in a window).
  screen(mode, lines = []) { this.mode = mode; this.lines = lines; this.draw(); }
  // Lets a program draw the whole screen itself.
  paint(fn) { this.mode = 'program'; fn(this.c.getContext('2d')); this.map.needsUpdate = true; }
  draw() {
    const g = this.c.getContext('2d'), W = 768, H = 448, f = (s, w = 640) => { g.font = `${w} ${s}px Archivo, sans-serif`; }; g.textAlign = 'left';
    g.fillStyle = this.mode === 'desktop' ? '#2f69b8' : '#0c141b'; g.fillRect(0, 0, W, H);
    const apps = Math.ceil((this.part.soft || 0) * 8 - 1e-6), tiles = ['#f29a38', '#5fc2ac', '#ee7599', '#f8c437', '#a995ea', '#86c264', '#6fb9e6', '#ef8f74'];
    if (this.mode === 'desktop') {
      for (let i = 0; i < 8; i++) { g.fillStyle = tiles[i]; g.beginPath(); g.roundRect(26, 22 + i * 51, 40, 40, 9); g.fill(); }
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(104, 44, 620, 340, 14); g.fill(); g.fillStyle = '#e7edf2'; g.beginPath(); g.roundRect(104, 44, 620, 46, [14, 14, 0, 0]); g.fill(); g.fillStyle = '#14202b'; f(22, 700); g.fillText('Your program', 124, 75); this.lines.forEach((t, i) => { f(i ? 27 : 44, i ? 560 : 760); g.fillText(t, 134, 156 + (i ? 14 : 0) + i * 48); });
      g.fillStyle = 'rgba(12,20,27,.55)'; g.fillRect(0, H - 34, W, 34);
    } else if (this.mode === 'text') { g.fillStyle = '#7dffb8'; f(28); this.lines.slice(-9).forEach((t, i) => g.fillText(t, 34, 56 + i * 44)); }
    else for (let i = 0; i < apps; i++) { g.globalAlpha = 0.55; g.fillStyle = tiles[i]; g.beginPath(); g.roundRect(166 + (i % 4) * 118, 112 + (i >> 2) * 124, 82, 82, 18); g.fill(); g.globalAlpha = 1; }
    this.map.needsUpdate = true;
  }
  sync() {}
  tick(dt, t) {
    this.each?.(dt); this.button.tick(dt); this.now = (this.now || 0) + ((this.on ? 1 : 0) - (this.now || 0)) * Math.min(1, dt * 3);
    if (this.fan) { this.fan.to = this.on ? 1 : 0; this.fan.tick(dt); } if (this.mobile) { this.mobile.to = this.has('modern') ? 1 : 0; this.mobile.tick(dt, t); }
    for (const w of this.wheels) w.rotation.z -= dt * 9 * this.now * (calm ? 0.2 : 1); if (this.lit) this.lit.emissiveIntensity = this.now * (0.7 + 0.3 * Math.sin(t * 6));
    for (const id in this.fall) { const g = this.groups[id]; this.fall[id] -= dt; const k = Math.min(1, Math.max(0, this.fall[id])); g.position.y = calm ? 0 : 5 * k * k; if (this.fall[id] <= 0) { g.position.y = 0; delete this.fall[id]; this.landed?.(id); } }
    if (this.dots) { this.dots.begin(this.stage.camera); this.streams.forEach((s, i) => s.tick(dt, this.dots, this.flow[i], this.on ? 6 : 0, 0.5)); this.dots.end(); }
  }
}
