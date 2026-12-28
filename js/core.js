// A map with the wires between its parts: a core, or the whole computer.
import * as THREE from 'three';
import { Stream, Swarm, mat, route } from './kit.js';
import { MapScene } from './making.js';
import { LINKS } from './work.js';

const S = 0.8, spot = ([x, y]) => [(x - 5) * S, (y - 5) * S], LOW = 0.06, HIGH = 0.16, DARK = new THREE.Color('#1c2731');
export class CoreScene extends MapScene {
  constructor(stage, parts, onTap = null, links = LINKS) {
    super(stage, parts, onTap); this.stage = stage; this.marks = []; this.dots = new Swarm('e', 160, 0.12); this.root.add(this.dots.mesh);
    for (const p of this.parts) { p.color = p.m.material.color.clone(); p.lit = p.want = 1; }
    this.off = mat('#6f8496', { roughness: 0.7 }).clone(); this.on = mat('#ffd257', { roughness: 0.4 }).clone(); this.on.emissive.set('#ffb800'); this.on.emissiveIntensity = 0.35;
    // Wires that run sideways lie lower, so a crossing looks like a bridge.
    this.links = Object.entries(links).map(([id, l]) => {
      const at = l.at.map(spot), g = new THREE.Group(), add = (geo, x, y, z) => { const m = new THREE.Mesh(geo, this.off); m.position.set(x, y, z); g.add(m); return m; }; let long = 0;
      at.slice(1).forEach(([x, z], i) => {
        const [a, b] = at[i], flat = Math.abs(b - z) < 1e-6, len = Math.hypot(x - a, z - b), y = flat ? LOW : HIGH, m = add(new THREE.CylinderGeometry(0.045, 0.045, len, 10), (a + x) / 2, y, (b + z) / 2); long += len;
        flat ? (m.rotation.z = Math.PI / 2) : (m.rotation.x = Math.PI / 2); for (const [u, v] of [[a, b], [x, z]]) add(new THREE.CylinderGeometry(0.045, 0.045, HIGH - LOW + 0.09, 10), u, (LOW + HIGH) / 2, v);
      });
      const [x, z] = at.at(-1), [a, b] = at.at(-2), dx = Math.sign(Math.round((x - a) * 1e6)), dz = Math.sign(Math.round((z - b) * 1e6)), tip = add(new THREE.ConeGeometry(0.12, 0.2, 14), x - dx * 0.08, dx ? LOW + 0.05 : HIGH, z - dz * 0.08); dx ? (tip.rotation.z = -dx * Math.PI / 2) : (tip.rotation.x = dz * Math.PI / 2);
      this.root.add(g); const best = at.slice(1).map((p, i) => [Math.hypot(p[0] - at[i][0], p[1] - at[i][1]), (p[0] + at[i][0]) / 2, (p[1] + at[i][1]) / 2]).sort((p, q) => q[0] - p[0])[0];
      return { id, g, long, mid: [best[1], 0.45, best[2]], path: route(at.map(([u, v]) => [u, 0.26, v, 0])), stream: new Stream(12, 0.02), lit: false };
    });
  }
  // parts: the ones that work now, or null for all. links: [wire, what is on it].
  light(parts, links = []) {
    for (const t of this.marks) this.stage.untag(t); this.marks = []; const put = [];
    for (const p of this.parts) p.want = !parts || parts.includes(p.id) ? 1 : 0;
    for (const l of this.links) { const hit = links.find(([id]) => id === l.id); l.lit = !!hit; for (const m of l.g.children) m.material = hit ? this.on : this.off; if (hit && hit[1] !== undefined) put.push([String(hit[1]), [...l.mid]]); }
    // Two labels next to each other move apart: one goes up and the other goes down.
    put.forEach(([a, p], i) => put.slice(0, i).forEach(([b, q]) => { if (Math.abs(p[2] - q[2]) < 0.4 && Math.abs(p[0] - q[0]) < 0.25 + 0.085 * (a.length + b.length)) { q[2] -= 0.27; p[2] += 0.27; } }));
    for (const [t, p] of put) this.marks.push(this.stage.tag(t, p, this, 'val'));
  }
  tick(dt) {
    super.tick(dt); for (const p of this.parts) { p.lit += (p.want - p.lit) * Math.min(1, dt * 7); p.m.material.color.copy(p.color).lerp(DARK, (1 - p.lit) * 0.72); if (p.t.material) p.t.material.opacity = 0.45 + 0.55 * p.lit; }
    this.dots.begin(this.stage.camera); for (const l of this.links) l.stream.tick(dt, this.dots, l.path, l.lit ? Math.min(12, Math.max(2, l.long * 1.6)) : 0, 1.7 / Math.max(1, l.long)); this.dots.end();
  }
}
