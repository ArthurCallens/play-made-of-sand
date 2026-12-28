// The level where the player brings plus and minus to every gate on the chip.
import * as THREE from 'three';
import { mat, box } from './kit.js';
import { print } from './pipeline.js';
import { SIZE, MINUS, PLUS, START, fixed, paint, powered } from './grid.js';
import { sound } from './sound.js';

const RED = '#e8663c', BLUE = '#3f8fe0';
export const POWER = { id: 'power', kind: 'power', name: 'Power for every gate', best: 0, words: {
  story: '<p>A NOT gives a 1 when its input is 0. So where does the power for that 1 come from? Not from the input. An input only opens and closes the switches. The power comes from the <b>battery</b>, and every gate is always connected to it.</p><p>Think of the NAND you drew. It had a plus tile and a minus tile. For a 1, the pink transistors connect the output to plus. For a 0, the blue ones connect it to minus. On the board we leave these two wires out, because every block has them.</p><p>On a real chip, they have to be there. The gates stand in long rows, and thin metal wires bring plus and minus to all of them. Here you see a small piece of a chip from above. The battery comes in at two corners.</p>',
  ask: '<b>Every gate must touch a plus wire and a minus wire.</b> Choose a wire and draw it with your finger. Each wire must lead back to its corner.',
  hints: ['There are four open rows, and three rows of gates. So you cannot give every row of gates its own two wires. Can two rows of gates share one wire?', 'Draw plus down the left side, and minus up the right side. Then the open rows take turns: plus, minus, plus, minus.'],
  learn: 'This is how real chips do it. The wires look like two combs that reach into each other, and two rows of gates share each wire. To make that work, every second row of gates is built upside down. Above these thin wires lie thicker and thicker ones, and at the edge of the chip hundreds of small metal contacts connect them to the battery. In the newest chips, some of these wires run along the back of the chip, so that there is more room for signals at the front.' } };
export const COMBS = ['++++++.', '+GGGGG-', '+------', '+GGGGG-', '++++++-', '.GGGGG-', '-------'];

export class PowerScene {
  constructor(on = null) {
    this.root = new THREE.Group(); this.floor = -0.55; this.view = { at: [0, 0, 0.1], size: [8.6, 8.4], el: 1.12 }; this.t = 0;
    const plate = box(SIZE + 0.7, 0.5, SIZE + 0.7, mat('#1c2731', { roughness: 0.5 }), 0.12); plate.position.y = -0.27; this.root.add(plate);
    this.cells = []; for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const gate = START[y][x] === 'G', g = new THREE.Group(); g.position.set(x - 3, 0, y - 3); this.root.add(g); const c = { x, y, gate, pop: 0 };
      const pad = box(0.94, 0.06, 0.94, mat('#2f3f4c', { roughness: 0.7 }), 0.03); g.add(pad);
      if (gate) { c.body = box(0.84, 0.34, 0.84, mat('#7b8894', { roughness: 0.45 }).clone(), 0.08); c.body.position.y = 0.2; const t = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), print('NAND', 256, 128, 78, '#fff')); t.rotation.x = -Math.PI / 2; t.position.y = 0.38; g.add(c.body, t); }
      else { c.wire = box(1, 0.2, 1, mat(RED, { metalness: 0.35, roughness: 0.35 }).clone(), 0.04); c.wire.position.y = 0.12; g.add(c.wire); }
      for (const [p, t] of [[PLUS, '+'], [MINUS, '−']]) if (p[0] === x && p[1] === y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), print(t, 128, 128, 120, '#fff')); m.rotation.x = -Math.PI / 2; m.position.y = 0.24; g.add(m); }
      this.cells.push(c);
    }
    this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshBasicMaterial({ visible: false })); this.sheet.rotation.x = -Math.PI / 2; this.sheet.position.y = 0.2; this.root.add(this.sheet); if (on) on(this.sheet, this);
  }
  sync() {}
  set(g) {
    this.told = powered(g); const { plus, minus, gates } = this.told;
    for (const c of this.cells) { const k = g[c.y][c.x], id = c.y * SIZE + c.x; if (c.gate) { const q = gates.find(p => p.x === c.x && p.y === c.y), ok = q.plus && q.minus; if (ok && !c.ok) c.pop = 1; c.ok = ok; c.body.material.color.set(ok ? '#2fa36f' : q.plus ? '#a9705c' : q.minus ? '#5d7fa8' : '#7b8894'); } else { c.wire.visible = k !== '.'; const live = plus.has(id) || minus.has(id); c.wire.material.color.set(k === '-' ? BLUE : RED); if (!live) c.wire.material.color.lerp(new THREE.Color('#56636f'), 0.62); } }
  }
  tick(dt) { for (const c of this.cells) if (c.gate) { c.pop = Math.max(0, c.pop - dt * 3); c.body.scale.y = 1 + 0.6 * Math.sin(c.pop * Math.PI); } }
}
export function powerStill(g) { const s = new PowerScene(); s.set(g || COMBS); return s; }

export function powerLevel(game, z, done) {
  const S = game.save; let g = [...(S.drafts.power || S.done.power || START)], ink = '+', act = null, last = '', hint = 0; const undo = [];
  const where = p => p && [Math.floor(p.x + SIZE / 2), Math.floor(p.z + SIZE / 2)], inside = c => c && c[0] >= 0 && c[1] >= 0 && c[0] < SIZE && c[1] < SIZE;
  const stroke = c => { if (!inside(c) || act === null || `${c}` === last) return; last = `${c}`; const n = paint(g, ...c, act); if (n.join() === g.join()) return; g = n; sound.pluck(act === '.' ? 1 : 3 + c[0]); S.drafts.power = g; game.store(); scene.set(g); panel(); };
  const scene = new PowerScene((plane, s) => game.stage.pick(plane, s, {
    down: h => { if (game.locked) return; const c = where(h.point); if (!inside(c)) return; hint = 0; last = ''; undo.push(g); act = !fixed(...c) && g[c[1]][c[0]] === ink ? '.' : ink; stroke(c); },
    move: e => stroke(where(game.stage.ground(e, 0.2))), up: () => { act = null; if (undo.at(-1)?.join() === g.join()) undo.pop(); panel(); } }));
  const tools = document.createElement('div'), pills = document.createElement('div'); tools.className = 'tabs'; pills.className = 'pills';
  tools.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; sound.tick(); hint = 0; const k = b.dataset.k; if (k === 'u') { if (undo.length) g = undo.pop(); } else if (k === 'r') { undo.push(g); g = [...START]; } else ink = k; S.drafts.power = g; game.store(); scene.set(g); panel(); };
  function panel() {
    const t = scene.told, N = t.gates.length, p = t.gates.filter(q => q.plus).length, m = t.gates.filter(q => q.minus).length;
    pills.innerHTML = `<span class="${p === N ? 'ok' : ''}">Plus: ${p} of ${N}</span><span class="${m === N ? 'ok' : ''}">Minus: ${m} of ${N}</span>`;
    tools.innerHTML = `<button data-k="+" aria-pressed="${ink === '+'}">Plus wire</button><button data-k="-" aria-pressed="${ink === '-'}">Minus wire</button><button data-k="u" ${undo.length ? '' : 'disabled'}>Undo</button><button data-k="r">Clear</button>`;
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${z.words.hints[hint - 1]}` : z.words.ask); game.go(t.ok ? 'Connect the battery' : `${t.good} of ${N} gates have power`, t.ok, run); game.alt('Hint', () => game.help(z, n => { hint = n; panel(); }, () => { undo.push(g); g = [...COMBS]; hint = 0; S.drafts.power = g; game.store(); scene.set(g); panel(); }));
  }
  async function run() { game.lock(true); for (let y = 1; y < SIZE; y += 2) { for (const c of scene.cells) if (c.gate && c.y === y) c.pop = 1; sound.pluck(3 + y); await game.run(0.5, () => {}); if (game.now !== scene) return; } game.lock(false); panel(); done(g); }
  game.body(pills, tools); game.scene(scene); scene.set(g); panel(); game.probe = () => g; game.board = scene;
}
