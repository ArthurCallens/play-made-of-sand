// Level 1. Swap atoms in a silicon crystal so that it starts to conduct.
import * as THREE from 'three';
import { COLS, ROWS, isFlaw, cellId, neighbours, crystal, NEED, BEST } from './crystal.js';
import { HUE, BACK, mat, metal, box, wire, Swarm, Stream, Lamp, route } from './kit.js';
import { sound } from './sound.js';

const X = c => c - (COLS - 1) / 2, Z = r => r - (ROWS - 1) / 2;
const FORMULAS = {
  n: { f: 'More free electrons conduct better.', g: n => `There ${n === 1 ? 'is 1 free electron' : `are ${n} free electrons`} in this crystal.`, why: 'Electricity is nothing more than electrons that move. If no electron can leave its place, no electricity can flow. Physicists write it as σ = q · n · µ, where n is the number of free electrons.' },
  p: { f: 'More gaps conduct better.', g: n => `There ${n === 1 ? 'is 1 gap' : `are ${n} gaps`} in this crystal.`, why: 'When an electron next to a gap jumps into it, it leaves a new gap behind. So the gap moves the other way, like an empty seat that moves along a row when people shift over.' },
};
const COPY = {
  n: { guest: 'phosphorus', thing: 'free electron', hue: HUE.n, tint: '#a9b9ff' },
  p: { guest: 'boron', thing: 'gap', hue: HUE.p, tint: '#ffb3c9' },
};

export class CrystalScene {
  constructor(stage, { kind = 'n', onTap = null } = {}) {
    this.stage = stage; this.kind = kind; this.root = new THREE.Group(); this.floor = -2.1;
    this.view = { at: [0, 0.35, -0.75], size: [8.7, 7.6], el: 1.0, az: 0 };
    this.atoms = []; this.colors = { si: new THREE.Color(HUE.silicon), tint: new THREE.Color(COPY[kind].tint), guest: new THREE.Color(COPY[kind].hue), dull: new THREE.Color('#667582') };
    const geo = new THREE.SphereGeometry(0.31, 28, 20), hit = new THREE.SphereGeometry(0.56, 8, 6), ghost = new THREE.MeshBasicMaterial({ visible: false });
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const id = cellId(c, r); if (isFlaw(kind, id)) { this.hole(c, r, hit, ghost, onTap, id); continue; }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: HUE.silicon, roughness: 0.32 }));
      m.position.set(X(c), 0, Z(r)); m.castShadow = m.receiveShadow = true; this.root.add(m);
      const a = { id, m, pop: 0, size: 1, to: 1, color: this.colors.si.clone(), hover: 0 }; this.atoms[id] = a;
      if (onTap) { const h = new THREE.Mesh(hit, ghost); h.position.copy(m.position); this.root.add(h); stage.pick(h, this, { tap: () => onTap(id), hover: v => { a.hover = v ? 1 : 0; } }); }
    }
    this.lattice();
    // Metal plates, wires and a lamp, so that moving electrons do something you can see.
    for (const s of [-1, 1]) { const p = box(0.22, 1.1, ROWS + 0.1, metal(), 0.06); p.position.set(s * 3.95, -0.35, 0); this.root.add(p); }
    this.lamp = new Lamp(1.15); this.lamp.root.position.set(0, -0.85, -4.1);
    const stand = box(1.5, 1.2, 1.2, mat('#e9eef2', { roughness: 0.6 }), 0.14); stand.position.set(0, -1.48, -4.1); this.root.add(stand);
    this.root.add(this.lamp.root, wire([[-3.95, -0.2, -2.5], [-3.95, -0.2, -4.1], [-0.4, -0.75, -4.1]]), wire([[3.95, -0.2, -2.5], [3.95, -0.2, -4.1], [0.4, -0.75, -4.1]]));
    this.swarm = new Swarm(kind === 'n' ? 'e' : 'h', 60, 0.24); this.root.add(this.swarm.mesh);
    this.wires = new Stream(16, 0.05);
    this.runners = new Map(); this.guests = []; this.state = crystal(kind, []);
  }
  hole(c, r, hit, ghost, onTap, id) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 26), mat('#5b4a3a', { transparent: true, opacity: 0.55 })); ring.rotation.x = Math.PI / 2; ring.position.set(X(c), 0, Z(r)); this.root.add(ring);
    if (onTap) { const h = new THREE.Mesh(hit, ghost); h.position.copy(ring.position); this.root.add(h); this.stage.pick(h, this, { tap: () => onTap(id) }); }
  }
  lattice() {
    const bonds = [], there = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS && !isFlaw(this.kind, cellId(c, r));
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!there(c, r)) continue;
      if (there(c + 1, r)) bonds.push([X(c) + 0.5, 0, Z(r), 'x']); if (there(c, r + 1)) bonds.push([X(c), 0, Z(r) + 0.5, 'z']);
    }
    const deep = [], drop = [], low = [], under = this.kind === 'n' ? ['#c9974a', '#dcae5c'] : ['#cf7f58', '#e2966e'];
    for (const y of [-1, -2]) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { deep.push([X(c), y * 0.86, Z(r)]); if (y === -1 && there(c, r)) drop.push([X(c), -0.43, Z(r), 'y']); if (c < COLS - 1) low.push([X(c) + 0.5, y * 0.86, Z(r), 'x']); if (r < ROWS - 1) low.push([X(c), y * 0.86, Z(r) + 0.5, 'z']); }
    const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (const [all, color] of [[bonds, '#d5dae6'], [[...low, ...drop], under[1]]]) { const b = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.062, 0.062, 1, 10), mat(color, { roughness: 0.6 }), all.length);
    all.forEach(([x, y, z, d], i) => { e.set(d === 'z' ? Math.PI / 2 : 0, 0, d === 'x' ? Math.PI / 2 : 0); b.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), one)); });
    b.receiveShadow = true; this.root.add(b); }
    const s = new THREE.InstancedMesh(new THREE.SphereGeometry(0.27, 16, 12), mat(under[0], { roughness: 0.7 }), deep.length); deep.forEach(([x, y, z], i) => s.setMatrixAt(i, m.makeTranslation(x, y, z))); s.castShadow = s.receiveShadow = true;
    this.root.add(s);
  }
  sync(d) {
    const before = new Set(this.guests); this.guests = d[this.kind]; this.state = crystal(this.kind, this.guests);
    const set = new Set(this.guests), clump = new Set(this.state.clumped), near = new Set(this.guests.flatMap(neighbours));
    for (const a of this.atoms) { if (!a) continue;
      a.color.copy(set.has(a.id) ? (clump.has(a.id) ? this.colors.dull : this.colors.guest) : near.has(a.id) ? this.colors.tint : this.colors.si);
      a.to = set.has(a.id) ? 1.28 : 1; if (set.has(a.id) !== before.has(a.id)) a.pop = 1; }
    for (const id of this.guests) if (!this.runners.has(id)) { const a = this.atoms[id]; this.runners.set(id, { x: a.m.position.x, y: 0.1, z: a.m.position.z, s: 0, a: Math.random() * 6.28, seed: Math.random() * 50, free: false }); }
    for (const id of this.runners.keys()) if (!set.has(id)) this.runners.delete(id);
    for (const [id, r] of this.runners) r.free = !clump.has(id);
    this.lamp.to = this.state.q ** 1.2;
  }
  tick(dt, t) {
    for (const a of this.atoms) { if (!a) continue;
      a.pop = Math.max(0, a.pop - dt * 2.6); a.size += (a.to - a.size) * Math.min(1, dt * 10);
      const k = a.size * (1 + 0.45 * Math.sin(a.pop * Math.PI) + 0.1 * a.hover); a.m.scale.setScalar(k); a.m.material.color.lerp(a.color, Math.min(1, dt * 9));
      a.m.position.y = Math.sin(t * 1.4 + a.id * 1.7) * 0.018; }
    const w = this.swarm; w.begin(this.stage.camera);
    for (const [id, r] of this.runners) {
      const home = this.atoms[id].m.position, dir = this.kind === 'n' ? 1 : -1;
      if (r.free) {
        r.a += Math.sin(t * 1.7 + r.seed) * 3 * dt; r.x += (dir * 0.85 + Math.cos(r.a) * 0.55) * dt; r.z += Math.sin(r.a) * 0.9 * dt;
        if (Math.abs(r.z) > 2.2) { r.z = Math.sign(r.z) * 2.2; r.a = -r.a; }
        const y = 0.52 + 0.1 * Math.abs(Math.sin(t * 5 + r.seed)); r.y += (y - r.y) * Math.min(1, dt * 6);
        if (r.x * dir > 3.75) { r.x = -3.75 * dir; r.s = 0; } r.s += (1 - r.s) * Math.min(1, dt * 7);
      } else { r.x += (home.x + 0.42 * Math.cos(r.seed) - r.x) * Math.min(1, dt * 7); r.z += (home.z + 0.42 * Math.sin(r.seed) - r.z) * Math.min(1, dt * 7); r.y += (0.3 - r.y) * Math.min(1, dt * 7); r.s += (0.72 - r.s) * Math.min(1, dt * 7); }
      w.add(r.x, r.y, r.z, r.s);
    }
    if (this.kind === 'n') { const p = this.path ||= route([[3.95, -0.05, -2.6, 0], [3.95, -0.05, -4.05, 0], [0.5, -0.5, -4.05, 0], [-0.5, -0.5, -4.05, 0], [-3.95, -0.05, -4.05, 0], [-3.95, -0.05, -2.6, 0]]); this.wires.tick(dt, w, p, this.state.active * 1.3, 0.13); }
    w.end(); this.lamp.tick(dt, t);
  }
}

export const level = {
  id: 'crystal', n: 1, title: 'Atoms', part: 'Crystals', own: ['n', 'p'],
  color: () => BACK.crystal,
  scene: (stage, o = {}) => new CrystalScene(stage, o),
  intro(game, done, kind = 'n') {
    let said = '', why = false;
    const c = COPY[kind], first = !game.save.atoms, count = k => crystal(k, game.draft[k]).active;
    game.stage.color(kind === 'n' ? BACK.crystal : BACK.crystalP);
    const card = document.createElement('button'); card.className = 'formula'; card.onclick = () => { why = !why; sound.tick(); paint(); game.fit(); };
    const paint = () => { const f = FORMULAS[kind]; card.innerHTML = why ? `<p>${f.why}</p>` : `<div><span>${f.f}</span></div><p>${f.g(count(kind))}</p>`; };
    const say = s => { if (s !== said) game.say(said = s); };
    const speak = () => {
      const s = crystal(kind, game.draft[kind]), n = s.active;
      if (!s.guests.length) return say(kind === 'n'
        ? `<b>This is silicon, which is made from sand.</b> All its electrons are stuck, so it does not conduct electricity. Tap an atom to swap it for a phosphorus atom, which brings one extra electron. Set ${NEED.n} electrons free, but never put two phosphorus atoms next to each other, not even diagonally.`
        : `<b>Now you do the opposite.</b> A boron atom has one electron too few, so it leaves a gap in the crystal. Place at least ${NEED.p} boron atoms that do not touch each other.`);
      if (s.clumped.length) return say(`<b>${s.clumped.length} of your atoms are next to each other.</b> Diagonal counts too. They hold on to each other, so they do not help. Tap one of them to take it away.`);
      if (kind === 'p') return say(n < NEED.p ? `<b>You have made ${n} ${n === 1 ? 'gap' : 'gaps'}.</b> An electron nearby can jump into a gap, and then it leaves a new gap behind. That is how gaps move through the crystal.` : `<b>You have made ${n} gaps, and that is enough.</b> From now on, silicon with extra electrons is blue, and silicon with gaps is pink. In the next levels, you will paint with these two colors.`);
      say(n === s.best ? `<b>You set ${s.best} electrons free, and more do not fit in this crystal.</b> Look at how brightly the lamp shines.` : n >= NEED.n ? `<b>You set ${n} electrons free, and that is enough to go on.</b> If you like a challenge: there is room for ${s.best}.` : `<b>You set ${n} ${n === 1 ? 'electron' : 'electrons'} free.</b> They move through the crystal and through the lamp. Place more phosphorus atoms, but leave at least one atom between them.`);
    };
    const tap = id => {
      if (isFlaw(kind, id)) { sound.dull(); say('<b>There is no atom in this place.</b> Real crystals also have small mistakes in them. Choose another place.'); return; }
      const has = game.draft[kind].includes(id), old = count(kind);
      game.change(d => { d[kind] = has ? d[kind].filter(x => x !== id) : [...d[kind], id]; });
      const now = crystal(kind, game.draft[kind]), p = [X(id % COLS), 0.3, Z((id / COLS) | 0)];
      if (has) sound.off(); else if (now.clumped.includes(id)) { sound.dull(); game.stage.burst(p, '#667582', 6, 0.07, 1.5); } else { sound.pluck(now.active + (kind === 'n' ? 0 : -3)); game.stage.burst(p, c.hue, 12); }
      if (kind === 'n' && now.active === now.best && old < now.best) { sound.stars(3); for (const h of ['#ffd257', '#2fa4ff', '#fff']) game.stage.burst([0, 1.2, -4.1], h, 26, 0.12, 5); }
      pin(); speak(); buttons(); paint();
    };
    let ptr; const pin = () => { if (!game.draft[kind].length && !ptr && first) ptr = game.stage.tag('<i></i>', [X(3), 0.2, Z(kind === 'n' ? 2 : 1)], game.now, 'ring'); else if (game.draft[kind].length) { game.stage.untag(ptr); ptr = null; } };
    const buttons = () => {
      const a = count('n') >= NEED.n, b = count('p') >= NEED.p, label = kind === 'n' ? `${count('n')} of ${NEED.n} electrons free` : `${count('p')} of ${NEED.p} gaps`;
      if (kind === 'n' && first) game.go(a ? 'Next: the boron crystal' : label, a, () => { sound.press(); level.intro(game, done, 'p'); });
      else game.go(a && b ? 'Both crystals are ready' : (kind === 'n' ? a : b) ? 'The other crystal needs more atoms' : label, a && b, () => { sound.press(); game.atomsDone(); });
      game.alt('Clear', () => { sound.off(); game.change(d => { d[kind] = []; }); pin(); speak(); buttons(); paint(); });
    };
    game.body(!first || kind === 'p' ? game.tabs([['n', 'Phosphorus crystal'], ['p', 'Boron crystal']], kind, k => level.intro(game, done, k)) : null, card);
    game.scene(new CrystalScene(game.stage, { kind, onTap: tap })); pin(); speak(); buttons(); paint();
  },
};
