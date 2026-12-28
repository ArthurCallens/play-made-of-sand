// The levels where the player shapes a modern transistor: fins, sheets, and two transistors on top of each other.
import * as THREE from 'three';
import { mat, box } from './kit.js';
import { SHAPES, change, judge } from './shape.js';
import { sound } from './sound.js';

const COLORS = { n: '#4d82ec', p: '#ee7599', '.': '#7a4fae', bad: '#e0452f' };
export const FIN = { id: 'fin', kind: 'shape', name: 'Cut the fins', best: 0, words: {
  story: '<p>Think of a transistor as a garden hose. The silicon is the hose, the electrons are the water, and the gate is your foot. If you press on the hose, the water stops.</p><p>For fifty years, the silicon was flat, and the gate only pressed on it <b>from above</b>. But engineers made transistors smaller and smaller, and then this was not enough anymore. At the bottom, far away from the gate, a little current kept sneaking through, even when the transistor was off. This is called <b>leaking</b>. A phone with leaking transistors gets hot, and its battery is soon empty.</p><p>The answer was to let the silicon stand up in thin walls, so that the gate can press on it <b>from more sides</b>. Such a wall is called a <b>fin</b>, and the transistor is called a <b>FinFET</b>. The first chips with fins came in 2011.</p><p>You look at the transistor from the front. Blue is silicon, purple is the gate, and the current comes towards you. In this puzzle, the gate can only stop a piece of silicon when it touches at least <b>two of its sides</b>.</p>',
  ask: '<b>Cut the silicon, so that nothing leaks and 20 pieces are left.</b> Tap a piece to cut there. The gate fills the gap.',
  hints: ['A piece in the middle of a thick wall touches no gate at all. How thick can a wall be, when every piece needs the gate on two sides?', 'Make walls that are one piece thick, with a gap between them. Cut the columns 1, 3, 5, 7 and 9 all the way down. Four walls are left.'],
  learn: 'You made a FinFET. Every fin has the gate on its left, on its right and on top. A thick block of silicon would carry more current, but you could not switch it off. That is the choice engineers always have to make: enough silicon to carry the current, but thin enough to stop it. A transistor that has to be strong gets two or three fins. But a fin still has one weak side: at the bottom, it is attached to the silicon below.' } };
export const SHEET = { id: 'sheet', kind: 'shape', name: 'Stack the sheets', best: 0, words: {
  story: '<p>Fins worked well for about ten years. Then they became too weak as well. More current needs more silicon, but there is only room for a few fins next to each other. And the bottom of a fin is attached to the silicon below, so there the gate cannot press on it.</p><p>So engineers turned the fin on its side, and cut it into flat <b>sheets</b> that float above each other. Now the gate goes <b>all the way around</b> every sheet, like a hand around a hose. This is called a <b>nanosheet</b> transistor, or gate-all-around. The first chips with them came in 2022, and the newest chips of today use them.</p><p>Here is a narrow place on the chip, with one fin in it. It has room for the current of 7 pieces. You need 12 in the same place. On the left, on the right and at the bottom there is glass. Glass does not control anything.</p>',
  ask: '<b>Fit at least 12 pieces of silicon in here, and let none of them leak.</b> Tap a place to change it from gate to silicon, or back.',
  hints: ['Two fins do not fit, because the glass at the sides is not a gate. Which two sides of a flat sheet can touch the gate?', 'Fill whole rows, and leave a row of gate between them. Use the rows 2, 4 and 6. Every piece then has the gate above it and below it.'],
  learn: 'You made a nanosheet transistor. It carries more current than the fin did, in the same place on the chip. A sheet in a real chip is only about 5 nanometers thick, which is a few dozen atoms at most. You may have heard of “2 nanometer” chips. That is only a name for a new generation: no part of the transistor is really 2 nanometers long.' } };
export const CFET = { id: 'cfet', kind: 'shape', name: 'One on top of the other', best: 0, words: {
  story: '<p>Remember your first gate. It needed two kinds of transistors: pink ones that connect the output to plus, and blue ones that connect it to minus. They always stood <b>next to each other</b>, with some empty room between them.</p><p>What do you do in a city when there is no more room on the ground? You build a second floor. In laboratories, engineers now put the pink transistor <b>under</b> the blue one. The pair then needs only about half the room. This is called a <b>CFET</b>. You cannot buy a chip with it yet. Researchers expect the first ones in the 2030s.</p><p>One gate goes around both of them. But blue and pink silicon may not come too close to each other, or current jumps from one to the other. There must be at least <b>two rows</b> between them.</p>',
  ask: '<b>Build a transistor with 8 blue pieces and one with 8 pink pieces in this narrow tower.</b> Choose a color below, and tap the places.',
  hints: ['Use what you learned about sheets: whole rows, with a row of gate between them. Keep one color at the top and the other one at the bottom.', 'Blue goes in rows 1 and 3. Then leave two rows open. Pink goes in rows 6 and 8. Every row has four places.'],
  learn: 'You stacked two transistors, and one gate switches both of them. Together they are a NOT, the first block from your CPU, in the room of a single transistor. For fifty years, chips got better because everything got smaller. Now engineers also build upwards.' } };
export const FORMS = [FIN, SHEET, CFET];
export const SAMPLE = {
  fin: Array(5).fill('.n.n.n.n.'), sheet: ['....', 'nnnn', '....', 'nnnn', '....', 'nnnn', '....'],
  cfet: ['nnnn', '....', 'nnnn', '....', '....', 'pppp', '....', 'pppp', '....', '....'],
};

export class ShapeScene {
  constructor(stage, id, onTap = null) {
    const { w, h, stands } = SHAPES[id], s = this.s = id === 'fin' ? 0.95 : id === 'sheet' ? 0.92 : 0.72; Object.assign(this, { id, w, h, root: new THREE.Group(), floor: -0.72, cells: [], on: false, t: 0 });
    this.view = { at: [0, h * s / 2 - 0.35, 0], size: [Math.max(w * s + 2.6, 5.6), h * s + 2.9], el: 0.3, az: 0.38 };
    const wide = w * s, base = box(wide + 1.2, 0.6, 3.6, mat(stands ? COLORS.n : '#c9d6de', { roughness: 0.5 }), 0.08); base.position.y = -0.34; this.root.add(base);
    for (const k of [-1, 1]) { const g = box(0.5, h * s, 1.5, mat('#c9d6de', { roughness: 0.3 }), 0.05); g.position.set(k * (wide / 2 + 0.3), h * s / 2, 0); this.root.add(g); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const m = box(s * 0.97, s * 0.97, 1, mat(COLORS['.'], { roughness: 0.4 }).clone(), 0.05); m.position.set((x - (w - 1) / 2) * s, (h - y - 0.5) * s, 0); this.root.add(m);
      const c = { x, y, m, k: '.', pop: 0, hover: 0, color: new THREE.Color(COLORS['.']) }; this.cells.push(c); if (onTap) stage.pick(m, this, { tap: () => onTap(x, y), hover: v => { c.hover = v ? 1 : 0; } });
    }
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.35 }), w * h * 2); this.dots.frustumCulled = false; this.dots.count = 0; this.root.add(this.dots); this.mt = new THREE.Matrix4(); this.ink = new THREE.Color();
  }
  sync() {}
  set(grid) { this.told = judge(this.id, grid); for (const c of this.cells) { const k = grid[c.y][c.x], j = this.told.cells.find(q => q.x === c.x && q.y === c.y); if (k !== c.k) c.pop = 1; c.k = k; c.ok = !j || j.ok; } this.tick(0); }
  // A piece that nobody controls lets current through while the transistor is off.
  tick(dt) {
    this.t += dt; let n = 0;
    for (const c of this.cells) {
      c.pop = Math.max(0, c.pop - dt * 4); const solid = c.k !== '.', long = solid ? 3 : 1.5, grow = 1 + 0.12 * Math.sin(c.pop * Math.PI); c.m.scale.set(grow, grow, long);
      c.color.set(solid && !c.ok ? COLORS.bad : COLORS[c.k]); c.m.material.color.copy(c.color); c.m.material.emissive.set(c.hover ? '#333333' : '#000000');
      if (solid && (this.on || !c.ok)) for (const k of [0, 0.5]) { const s = (this.t * (this.on ? 0.9 : 0.4) + k + (c.x * 0.37 + c.y * 0.61)) % 1; this.dots.setMatrixAt(n, this.mt.makeTranslation(c.m.position.x, c.m.position.y, 1.5 + s * 1.1)); this.dots.setColorAt(n, this.ink.set(c.ok ? (c.k === 'n' ? '#1f86e6' : '#ffd9e4') : '#ff8a5c')); n++; }
    }
    this.dots.count = n; this.dots.instanceMatrix.needsUpdate = true; if (this.dots.instanceColor) this.dots.instanceColor.needsUpdate = true;
  }
}
export function shapeStill(stage, id, grid) { const s = new ShapeScene(stage, id); s.on = true; s.set(grid || SAMPLE[id]); s.tick(0.3); return s; }

export function shapeLevel(game, z, done) {
  const S = game.save, rule = SHAPES[z.id]; let grid = [...([S.drafts[z.id], S.done[z.id]].find(Array.isArray) || rule.start)], brush = 'n', hint = 0; const undo = [];
  const scene = new ShapeScene(game.stage, z.id, tap), pills = document.createElement('div'); pills.className = 'pills';
  const keep = () => { S.drafts[z.id] = grid; game.store(); scene.set(grid); panel(); };
  function tap(x, y) { if (game.locked) return; const now = grid[y][x], k = now === brush ? '.' : brush; undo.push(grid); grid = change(z.id, grid, x, y, k); hint = 0; sound.pluck(k === '.' ? 1 : 3 + (rule.h - y) % 6); keep(); }
  const tools = document.createElement('div'); tools.className = 'tabs';
  tools.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; sound.tick(); hint = 0; if (b.dataset.k === 'u') { if (undo.length) grid = undo.pop(); return keep(); } if (b.dataset.k === 'r') { undo.push(grid); grid = [...rule.start]; return keep(); } brush = b.dataset.k; panel(); };
  function panel() {
    const t = scene.told, names = { n: 'Blue', p: 'Pink' }, two = !!rule.need.p, short = Object.entries(rule.need).find(([k, n]) => t.count[k] < n);
    pills.innerHTML = Object.entries(rule.need).map(([k, n]) => `<span class="${t.count[k] >= n ? 'ok' : ''}">${two ? names[k] : 'Good pieces'}: ${t.count[k]} of ${n}</span>`).join('') + `<span class="${t.leaks ? 'no' : 'ok'}">${t.leaks ? `${t.leaks} leaking` : 'No leaks'}</span>`;
    tools.innerHTML = (two ? ['n', 'p'].map(k => `<button data-k="${k}" aria-pressed="${k === brush}">${names[k]}</button>`).join('') : '') + `<button data-k="u" ${undo.length ? '' : 'disabled'}>Undo</button><button data-k="r">Start again</button>`;
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${z.words.hints[hint - 1]}` : `${z.words.ask}${t.leaks ? ' The red pieces leak, because the gate touches fewer than two of their sides.' : t.close ? ' The red pieces are too close to the other color.' : ''}`);
    game.go(t.ok ? 'Switch it on' : t.leaks ? 'It still leaks' : t.close ? 'Blue and pink are too close' : short ? `You need more ${two ? names[short[0]].toLowerCase() : 'silicon'}` : '', t.ok, run); game.alt('Hint', () => game.help(z, n => { hint = n; panel(); }));
  }
  async function run() {
    game.lock(true); hint = 0; for (const on of [false, true, false, true]) { scene.on = on; sound.pluck(on ? 7 : 2); game.say(on ? '<b>The gate is on.</b> Current flows through every piece of silicon.' : '<b>The gate is off.</b> Nothing gets through.'); await game.run(on ? 1.3 : 0.9, () => {}); if (game.now !== scene) return; }
    game.lock(false); panel(); done(grid);
  }
  game.body(pills, tools); game.scene(scene); scene.set(grid); panel(); game.probe = () => grid; game.board = scene;
}
