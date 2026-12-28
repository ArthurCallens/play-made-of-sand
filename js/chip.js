// The chip: your own drawing of the gate, repeated until the chip is full.
import * as THREE from 'three';
import { mat, metal, box } from './kit.js';
import { cellsOf, padAt, used, isInput } from './floor.js';

export const ROOM = 100000; // pieces on this little chip
export const fits = d => Math.floor(ROOM / used(d).all);
const INKS = { n: '#4d82ec', p: '#ee7599', m: '#d3a347' };

export function print(z, d) {
  const w = z.map[0].length, h = z.map.length, S = 32, c = document.createElement('canvas'); c.width = (w + 1) * S; c.height = (h + 1) * S; const g = c.getContext('2d');
  g.fillStyle = '#33414d'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < cellsOf(z); i++) {
    const x = (i % w + 0.5) * S, y = (((i / w) | 0) + 0.5) * S, pad = padAt(z, i), ink = pad ? (isInput(pad) ? '#f08a24' : '#d3a347') : INKS[d.floor[i]];
    if (ink) { g.fillStyle = ink; g.fillRect(x, y, S, S); }
    if (d.gate[i] === 'g') { g.fillStyle = '#6a2fa5'; g.fillRect(x + S * 0.27, y + S * 0.27, S * 0.46, S * 0.46); for (const [a, b, X, Y, W, H] of [[1, 0, 0.6, 0.27, 0.4, 0.46], [-1, 0, 0, 0.27, 0.4, 0.46], [0, 1, 0.27, 0.6, 0.46, 0.4], [0, -1, 0.27, 0, 0.46, 0.4]]) { const j = i + a + b * w; if (d.gate[j] === 'g' || isInput(padAt(z, Math.max(0, Math.min(cellsOf(z) - 1, j))))) g.fillRect(x + S * X, y + S * Y, S * W, S * H); } }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// The parts of the processor as fields on the chip. A field is as large as the part is.
const FIELD = ['#e3a08c', '#9dc486', '#8fb2de', '#dfc566', '#b9abdf', '#7fc2b2'];
export function fields(parts, x = 0, y = 0, w = 1, h = 1) {
  const list = [...parts].sort((a, b) => b.size - a.size), sum = l => l.reduce((s, p) => s + p.size, 0), all = sum(list); if (!list.length || !all) return []; if (list.length === 1) return [{ ...list[0], x, y, w, h }];
  let k = 1; while (k < list.length - 1 && sum(list.slice(0, k)) < all / 2 - list[k].size / 2) k++; const a = list.slice(0, k), b = list.slice(k), f = sum(a) / all;
  return w >= h ? [...fields(a, x, y, w * f, h), ...fields(b, x + w * f, y, w * (1 - f), h)] : [...fields(a, x, y, w, h * f), ...fields(b, x, y + h * f, w, h * (1 - f))];
}
function floorplan(parts) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.textAlign = 'center';
  fields(parts).forEach((p, i) => { const [x, y, w, h] = [p.x, p.y, p.w, p.h].map(v => v * N); g.globalAlpha = 0.72; g.fillStyle = FIELD[i % 6]; g.fillRect(x + 5, y + 5, w - 10, h - 10); g.globalAlpha = 1; g.strokeStyle = '#14202b'; g.lineWidth = 6; g.strokeRect(x + 5, y + 5, w - 10, h - 10);
    // Tall narrow fields carry their name sideways.
    const up = h > w * 1.4, long = up ? h : w, short = up ? w : h; g.save(); g.translate(x + w / 2, y + h / 2); if (up) g.rotate(-Math.PI / 2); let s = Math.min(84, short * 0.42); g.font = `750 ${s}px Archivo, sans-serif`; const wide = g.measureText(p.name).width; if (wide > long * 0.85) { s *= long * 0.85 / wide; } g.fillStyle = '#14202b'; g.font = `750 ${s}px Archivo, sans-serif`; const two = short > s * 2.1; g.fillText(p.name, 0, two ? s * 0.1 : s * 0.35); if (two) { g.font = `600 ${s * 0.55}px Archivo, sans-serif`; g.fillText(`${p.size} gates`, 0, s * 0.8); } g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export class ChipScene {
  // plan: { total, parts: [{ name, size }] } shows one processor instead of a chip full of loose gates.
  constructor(stage, z, d, plan) {
    this.root = new THREE.Group(); this.floor = -0.6; const n = Math.round(Math.sqrt(plan ? plan.total : fits(d)));
    // The chip always has the same size, so a wasteful drawing gives fewer and bigger gates.
    const S = 10, map = print(z, d); map.repeat.set(n, n);
    const plate = box(S + 1.6, 0.5, S + 1.6, mat('#1c2731', { roughness: 0.4 }), 0.12); plate.position.y = -0.27; this.root.add(plate);
    const die = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshStandardMaterial({ map, roughness: 0.4 })); die.rotation.x = -Math.PI / 2; die.position.y = 0.01; die.receiveShadow = true; this.root.add(die);
    for (let i = 0; i < 16; i++) for (const [x, z2, a] of [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => [a ? a * 6.05 : (i - 7.5) * 0.62, b ? b * 6.05 : (i - 7.5) * 0.62, a])) { const p = box(a ? 0.9 : 0.3, 0.1, a ? 0.3 : 0.9, metal(), 0.03); p.position.set(x, -0.3, z2); this.root.add(p); }
    if (plan) { this.map = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshBasicMaterial({ map: floorplan(plan.parts), transparent: true })); this.map.rotation.x = -Math.PI / 2; this.map.position.y = 0.03; this.root.add(this.map); }
    // The middle of one copy, for the camera to dive to.
    const k = Math.floor(n / 2), one = S / n, at = [(k + 0.5) * one - S / 2, 0, S / 2 - (k + 0.5) * one];
    this.far = { at: [0, 0, 0], size: [12.6, 12], el: 1.0 }; this.near = { at, size: [one * 1.3, one * 1.3], el: 1.4 }; this.view = this.far;
  }
  near2(on) { if (this.map) this.map.visible = !on; }
  sync() {} tick() {}
}
