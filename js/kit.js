// Shared props: materials, electrons, lamps and wires.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const INK = '#14202b';
export const HUE = {
  silicon: '#8f9bb3', deep: '#6d7893',
  n: '#1f4fc4', nSoft: '#6583ff', electron: '#1f86e6',
  p: '#c2285a', pSoft: '#ff6d9a', hole: '#ff4f86',
  brass: '#d3a347', copper: '#d9774a', plum: '#5b2a86', cream: '#e9eef2',
  a: '#f08a24', b: '#1b9c8d', c: '#8a63d8',
};
export const BACK = { crystal: '#e8e4d8', crystalP: '#ebdfdc', chip: '#dfe5ea' };

const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0, ...o }));
  return mats.get(key);
}
export const metal = (c = HUE.brass) => mat(c, { metalness: 0.85, roughness: 0.28 });
export const jelly = (color, opacity = 0.42) => new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.15, depthWrite: false });

export function box(w, h, d, material, r = 0.08) {
  // A round edge that is hardly visible does not need three steps.
  const e = Math.min(r, w / 2.01, h / 2.01, d / 2.01), m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, e < 0.045 ? 1 : 3, e), material);
  m.castShadow = m.receiveShadow = true; return m;
}
export function cyl(r, h, material, r2 = r, seg = 28) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), material); m.castShadow = m.receiveShadow = true; return m;
}
export function ball(r, material, seg = 24) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg * 0.7 | 0), material); m.castShadow = true; m.receiveShadow = true; return m;
}

// Turns all loose pieces in a group that have the same material into one piece, because a phone draws one large
// piece much faster than fifty small ones. Pieces that move by themselves are marked with loose, and stay as they are.
export function fuse(root) {
  root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), sets = new Map(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  const walk = o => { for (const k of o.children) { if (k.loose || !k.visible || k.isInstancedMesh) continue; if (k.isMesh && !k.children.length && !Array.isArray(k.material)) { const id = `${k.material.uuid} ${k.castShadow} ${k.receiveShadow}`; sets.has(id) ? sets.get(id).push(k) : sets.set(id, [k]); } walk(k); } }; walk(root);
  for (const list of sets.values()) {
    if (list.length < 2) continue; const N = list.reduce((s, k) => s + k.geometry.attributes.position.count, 0), I = list.reduce((s, k) => s + (k.geometry.index || k.geometry.attributes.position).count, 0);
    const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = N > 65535 ? new Uint32Array(I) : new Uint16Array(I); let a = 0, b = 0;
    for (const k of list) {
      const g = k.geometry, p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv; m4.multiplyMatrices(back, k.matrixWorld); n3.getNormalMatrix(m4);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(pos, (a + i) * 3); v.fromBufferAttribute(q, i).applyMatrix3(n3).normalize().toArray(nor, (a + i) * 3); if (u) { uv[(a + i) * 2] = u.getX(i); uv[(a + i) * 2 + 1] = u.getY(i); } }
      const n = (g.index || p).count; for (let i = 0; i < n; i++) idx[b + i] = a + (g.index ? g.index.getX(i) : i); a += p.count; b += n; k.removeFromParent(); if (!g.shared) g.dispose();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; root.add(m);
  }
  return root;
}
export const loose = o => Object.assign(o, { loose: true });

// A box that can change size every frame: a unit box, scaled.
const unit = new THREE.BoxGeometry(1, 1, 1); unit.shared = true;
export function slab(material) { const m = new THREE.Mesh(unit, material); m.castShadow = true; m.receiveShadow = true; m.put = (x0, x1, y0, y1, z0, z1) => { m.scale.set(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; }; return m; }

export function wire(points, color = HUE.copper, r = 0.065) {
  const path = new THREE.CurvePath(), v = points.map(p => new THREE.Vector3(...p));
  // Straight runs with rounded corners.
  let from = v[0];
  for (let i = 1; i < v.length; i++) {
    if (i === v.length - 1) { path.add(new THREE.LineCurve3(from, v[i])); break; }
    const a = v[i].clone().sub(v[i - 1]), b = v[i + 1].clone().sub(v[i]);
    const c = Math.min(0.35, a.length() / 2, b.length() / 2);
    const p = v[i].clone().sub(a.setLength(c)), q = v[i].clone().add(b.setLength(c));
    path.add(new THREE.LineCurve3(from, p)); path.add(new THREE.QuadraticBezierCurve3(p, v[i], q)); from = q;
  }
  const m = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(24, points.length * 14), r, 10), metal(color));
  m.castShadow = true; m.path = path; return m;
}


// ---- electrons and gaps -------------------------------------------------
// Every electron carries a minus sign, because that is its charge.
function faceTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = HUE.electron; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(92, 117, 72, 22, 6); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let face, eGeo, hGeo;
export class Swarm {
  constructor(kind, max = 80, r = 0.13) {
    face ||= faceTexture();
    eGeo ||= Object.assign(new THREE.SphereGeometry(1, 20, 14), { shared: true });
    hGeo ||= Object.assign(new THREE.TorusGeometry(0.72, 0.3, 10, 22), { shared: true });
    const m = kind === 'e'
      ? (Swarm.em ||= new THREE.MeshStandardMaterial({ map: face, roughness: 0.25, emissive: '#1478ff', emissiveIntensity: 0.12 }))
      : (Swarm.hm ||= new THREE.MeshStandardMaterial({ color: HUE.hole, roughness: 0.3, emissive: '#ff1f66', emissiveIntensity: 0.3 }));
    this.mesh = new THREE.InstancedMesh(kind === 'e' ? eGeo : hGeo, m, max);
    this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.count = 0;
    this.r = r; this.max = max; this.n = 0;
    this.m = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
  }
  begin(camera) { this.q = this.mesh.getWorldQuaternion(this.q || new THREE.Quaternion()).invert().multiply(camera.quaternion); this.n = 0; }
  add(x, y, z, s = 1) {
    if (this.n >= this.max || s < 0.02) return;
    const k = this.r * s;
    this.mesh.setMatrixAt(this.n++, this.m.compose(this.v.set(x, y, z), this.q, this.s.set(k, k, k)));
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; }
}


// Carriers that drift about inside a box.
export class Wander {
  constructor(n, speed = 0.7) { this.speed = speed; this.p = Array.from({ length: n }, () => ({ u: Math.random(), v: Math.random(), w: Math.random(), a: Math.random() * 6.28, s: 1, seed: Math.random() * 100 })); }
  tick(dt, t, swarm, [x0, x1, y0, y1, z0, z1], show = this.p.length) {
    const sx = Math.max(0.05, x1 - x0), sy = y1 - y0, sz = z1 - z0;
    this.p.forEach((q, i) => {
      q.s += ((i < show ? 1 : 0) - q.s) * Math.min(1, dt * 6);
      q.a += (Math.sin(t * 1.3 + q.seed) * 2.4) * dt;
      q.u += Math.cos(q.a) * this.speed * dt / sx; q.w += Math.sin(q.a) * this.speed * dt / sz; q.v += Math.sin(t * 0.9 + q.seed * 3) * 0.25 * dt / Math.max(sy, 0.1);
      if (q.u < 0 || q.u > 1) { q.u = Math.min(1, Math.max(0, q.u)); q.a = Math.PI - q.a; }
      if (q.w < 0 || q.w > 1) { q.w = Math.min(1, Math.max(0, q.w)); q.a = -q.a; }
      q.v = Math.min(1, Math.max(0, q.v));
      swarm.add(x0 + q.u * sx, y0 + q.v * sy, z0 + q.w * sz, q.s);
    });
  }
}

// Carriers that travel along a route from 0 to 1 and start over.
export class Stream {
  constructor(max, spread = 0.2) { this.p = Array.from({ length: max }, (_, i) => ({ s: (i * 0.618) % 1, on: 0, jx: (Math.random() - 0.5) * 2 * spread, jy: (Math.random() - 0.5) * spread, jz: (Math.random() - 0.5) * 2, k: 0.8 + Math.random() * 0.4 })); }
  // route(s) returns [x, y, z, halfDepth]; want = how many should be moving.
  tick(dt, swarm, route, want, speed, onEnd) {
    this.p.forEach((q, i) => {
      const target = i < want ? Math.min(1, want - i) : 0;
      q.on += (target - q.on) * Math.min(1, dt * 5);
      if (q.on < 0.02) return;
      q.s += dt * speed * q.k;
      if (q.s >= 1) { q.s -= 1; onEnd?.(q, i); }
      const [x, y, z, d = 0.2] = route(q.s), edge = Math.min(1, q.s * 10, (1 - q.s) * 10);
      swarm.add(x + q.jx * 0.3, y + q.jy * 0.4, z + q.jz * d, q.on * Math.max(0.05, edge));
    });
  }
}
export function route(points) {
  const len = [0]; for (let i = 1; i < points.length; i++) len.push(len[i - 1] + Math.hypot(...points[i].slice(0, 3).map((v, k) => v - points[i - 1][k])));
  const total = len.at(-1) || 1;
  return s => { const d = s * total; let i = 1; while (i < len.length - 1 && len[i] < d) i++; const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), a = points[i - 1], b = points[i]; return a.map((v, j) => v + (b[j] - v) * k); };
}

// ---- lamp, battery, button ----------------------------------------------
let glow;
export class Lamp {
  constructor(scale = 1) {
    const g = this.root = new THREE.Group(); g.scale.setScalar(scale);
    const base = cyl(0.34, 0.42, metal('#c9ccd6'), 0.3); base.position.y = 0.21;
    for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.325 - i * 0.012, 0.035, 8, 28), metal('#aeb3c2')); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1 + i * 0.12; g.add(ring); }
    const pts = [[0.24, 0], [0.27, 0.12], [0.42, 0.36], [0.56, 0.62], [0.58, 0.86], [0.46, 1.12], [0.24, 1.28], [0, 1.33]].map(p => new THREE.Vector2(...p));
    this.glass = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(28), 32), new THREE.MeshPhysicalMaterial({ color: '#fff9ea', transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1, emissive: '#ffcf4a', emissiveIntensity: 0, depthWrite: false }));
    this.glass.position.y = 0.4;
    this.core = new THREE.Mesh(new THREE.TorusKnotGeometry(0.13, 0.026, 60, 8, 2, 5), new THREE.MeshStandardMaterial({ color: '#7a5a3a', emissive: '#ffd257', emissiveIntensity: 0 })); this.core.position.y = 1.1;
    const post = cyl(0.02, 0.6, metal('#aeb3c2')); post.position.y = 0.7;
    if (!glow) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.25, 'rgba(255,236,140,.75)'); r.addColorStop(1, 'rgba(255,225,110,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); glow = new THREE.CanvasTexture(c); glow.colorSpace = THREE.SRGBColorSpace; }
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); this.halo.renderOrder = 5; this.halo.position.y = 1.1;
    this.light = new THREE.PointLight('#ffd76a', 0, 9, 1.6); this.light.position.y = 1.5;
    g.add(base, post, this.core, this.glass, this.halo, this.light);
    this.v = 0; this.to = 0;
  }
  tick(dt, t = 0) {
    this.v += (this.to - this.v) * Math.min(1, dt * 9);
    const v = this.v, f = v < 0.02 ? 0 : v * (0.96 + 0.04 * Math.sin(t * 31));
    this.core.material.emissiveIntensity = f * 5; this.glass.material.emissiveIntensity = f * 1.5; this.glass.material.opacity = 0.42 + 0.4 * Math.min(1, f);
    this.halo.material.opacity = Math.min(1, f * 1.1); this.halo.scale.setScalar(1.6 + 3.2 * f); this.light.intensity = 14 * f;
  }
}
export class Battery {
  constructor() {
    const g = this.root = new THREE.Group(), i = this.body = new THREE.Group();
    const a = cyl(0.42, 1.5, mat('#1c2731', { roughness: 0.45 })), b = cyl(0.425, 0.6, mat(HUE.a)), c = cyl(0.42, 0.06, metal('#cfd3df')), d = cyl(0.15, 0.16, metal('#cfd3df'));
    b.position.y = 0.55; c.position.y = 0.87; d.position.y = 0.96; i.add(a, b, c, d);
    i.rotation.z = -Math.PI / 2; g.add(i); this.turn = 0; this.to = 0;
  }
  tick(dt) { this.turn += (this.to - this.turn) * Math.min(1, dt * 9); this.root.rotation.y = this.turn; }
}
export class PushButton {
  constructor(color, r = 0.55) {
    const g = this.root = new THREE.Group();
    const rim = cyl(r * 1.28, 0.2, mat(INK, { roughness: 0.5 }), r * 1.2); rim.position.y = 0.1;
    this.cap = cyl(r, 0.42, mat(color, { roughness: 0.3 }), r * 0.93); this.cap.position.y = 0.36;
    g.add(rim, this.cap); loose(g); this.down = 0; this.v = 0;
  }
  tick(dt) { this.v += (this.down - this.v) * Math.min(1, dt * 18); this.cap.position.y = 0.36 - 0.2 * this.v; }
}


// Things a circuit can drive besides a lamp. They behave like one: set `to`, then tick.
export class Phone {
  constructor() {
    const g = this.root = new THREE.Group(), body = box(1, 0.2, 1.7, mat('#1c2731', { roughness: 0.3 }), 0.09); body.position.y = 0.55; g.add(body);
    this.face = new THREE.MeshStandardMaterial({ color: '#36434f', emissive: '#7dffb8', emissiveIntensity: 0 }); const face = box(0.84, 0.03, 1.4, this.face, 0.01); face.position.y = 0.665; g.add(face);
    this.bars = [0, 1, 2].map(i => { const b = box(0.5, 0.04, 0.2, new THREE.MeshStandardMaterial({ color: '#1c2731' }), 0.01); b.position.set(0, 0.69, 0.36 - i * 0.3); g.add(b); return b; }); this.v = this.to = 0;
  }
  tick(dt, t) { this.v += (this.to - this.v) * Math.min(1, dt * 9); this.face.emissiveIntensity = 0.75 * Math.min(1, this.v); const k = (t * 2.2 | 0) % 4; this.bars.forEach((b, i) => { b.visible = this.v > 0.5 && i < k; }); }
}
export class Motor {
  constructor() {
    const g = this.root = new THREE.Group(), base = cyl(0.42, 0.7, mat('#5b2a86')), cap = cyl(0.16, 0.22, metal('#c9ccd6')); base.position.y = 0.35; this.fan = new THREE.Group(); this.fan.position.y = 0.85; this.fan.add(cap);
    for (let i = 0; i < 3; i++) { const a = new THREE.Group(), b = box(0.75, 0.05, 0.36, mat('#e98436'), 0.02); b.position.x = 0.48; b.rotation.x = 0.35; a.rotation.y = i * 2.094; a.add(b); this.fan.add(a); } g.add(base, this.fan); this.v = this.to = 0;
  }
  tick(dt) { this.v += (this.to - this.v) * Math.min(1, dt * 2.5); this.fan.rotation.y += this.v * dt * 13; }
}
