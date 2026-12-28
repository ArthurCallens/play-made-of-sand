// The level where the player brings the tick to every memory block at the same moment.
import * as THREE from 'three';
import { mat, box } from './kit.js';
import { print } from './pipeline.js';
import { ANSWERS, MAPS, SIDE, arrive, lay, put } from './tree.js';
import { sound } from './sound.js';

export const TREE = { id: 'tree', kind: 'tree', name: 'Who makes the tick?', best: 0, words: {
  story: '<p>Next to the chip sits a small <b>crystal of quartz</b>. When it gets electricity, it shakes, always at the same speed. The chip turns every shake into many ticks. A fast chip gets billions of them in one second.</p><p>The tick does <b>not</b> go to every gate. A NAND needs no tick: it answers as soon as its inputs change. Only the blocks that <b>remember</b> something are connected to it, like your TICK block and the BOX that comes next. The tick tells them when to take over a new value.</p><p>But there is a problem. A signal needs time to travel through a wire. If one block hears the tick later than another, it takes over the wrong value. So all of them must hear it at the same moment.</p>',
  hints: ['A block that is near the start must not get a shortcut. Its wire has to be just as long as the wire to the block that is farthest away. So let the wires split late, or take a longer way around.', ''],
  learn: 'Engineers call this a <b>clock tree</b>: one trunk that splits into more and more branches, all equally long. A signal gets weaker on its way, so there are small amplifiers in the branches. Each one is just two NOT blocks in a row. In a real chip, this tree reaches millions of memory blocks, and it uses a large part of the power, because it never rests.' } };
const TIPS = ['Draw a line from the start to the left and to the right. At both ends, split it into one branch up and one branch down. It looks like a lying H.', 'Do not split at once. First go to the right, until you are one tile past the upper and lower block. Split there: one branch up, one down, and one straight on.', 'Go up to the middle of the chip first. Draw a line from the left edge to the right edge there. Then go down along both edges to the lower blocks, and go up one tile away from the edges to the upper ones.'];

export class TreeScene {
  constructor(map, on = null) {
    this.root = new THREE.Group(); this.floor = -0.55; this.view = { at: [0, 0, 0.1], size: [9.9, 9.6], el: 1.12 }; this.wave = -1; const O = (SIDE - 1) / 2;
    const plate = box(SIDE + 0.7, 0.5, SIDE + 0.7, mat('#1c2731', { roughness: 0.5 }), 0.12); plate.position.y = -0.27; this.root.add(plate); this.cells = [];
    for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
      const k = map[y][x], g = new THREE.Group(), c = { x, y, k, id: y * SIDE + x, pop: 0 }; g.position.set(x - O, 0, y - O); this.root.add(g); g.add(box(0.94, 0.06, 0.94, mat('#2f3f4c', { roughness: 0.7 }), 0.03));
      if (k === 'M' || k === 'G' || k === 'S') { c.body = box(0.92, k === 'G' ? 0.2 : 0.4, 0.92, mat({ M: '#7b8894', G: '#46545f', S: '#e0a21f' }[k], { roughness: 0.45 }).clone(), 0.08); c.body.position.y = k === 'G' ? 0.13 : 0.23; c.top = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), null); c.top.rotation.x = -Math.PI / 2; c.top.position.y = k === 'G' ? 0.24 : 0.44; g.add(c.body, c.top); this.sign(c, { M: '–', G: 'gate', S: 'start' }[k]); }
      else { c.wire = box(1, 0.2, 1, mat('#e0a21f', { metalness: 0.35, roughness: 0.35 }).clone(), 0.04); c.wire.position.y = 0.12; c.wire.visible = false; g.add(c.wire); }
      this.cells.push(c);
    }
    this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(SIDE, SIDE), new THREE.MeshBasicMaterial({ visible: false })); this.sheet.rotation.x = -Math.PI / 2; this.sheet.position.y = 0.2; this.root.add(this.sheet); if (on) on(this.sheet, this);
  }
  sign(c, text) { if (c.said === text) return; c.said = text; this.texts ||= {}; c.top.material = this.texts[text] ||= print(text, 128, 128, text.length > 2 ? 42 : 84, '#fff'); }
  sync() {}
  set(g) {
    const t = this.told = arrive(g);
    for (const c of this.cells) if (c.k === 'M') { const b = t.blocks.find(q => q.x === c.x && q.y === c.y); c.at = b.at; this.sign(c, b.at === null ? '–' : String(b.at)); c.body.material.color.set(t.ok ? '#2fa36f' : b.at === null ? '#7b8894' : '#4d82ec'); } else if (c.wire) { c.at = t.times.get(c.id); c.wire.visible = g[c.y][c.x] === '#'; }
    this.tick(0);
  }
  // wave: how far the tick has come, in tiles.
  tick(dt) { for (const c of this.cells) { if (c.wire?.visible) { const lit = this.wave >= 0 && c.at !== undefined ? Math.max(0, 1 - Math.abs(this.wave - c.at) / 1.6) : 0; c.wire.material.color.set(c.at === undefined ? '#6b665a' : '#e0a21f'); c.wire.material.emissive.set('#fff3b0').multiplyScalar(lit * 0.8); c.wire.position.y = 0.12 + lit * 0.12; } if (c.k === 'M') { c.pop = Math.max(0, c.pop - dt * 2.5); c.body.scale.y = 1 + 0.5 * Math.sin(c.pop * Math.PI); c.top.position.y = 0.23 + 0.21 * c.body.scale.y; } } }
}
export function treeStill() { const s = new TreeScene(MAPS[0]); s.set(lay(MAPS[0], ...ANSWERS[0])); return s; }

export function treeLevel(game, z, done) {
  let round = 0, g, act = null, last = '', hint = 0, scene; const undo = [], O = SIDE / 2, tools = document.createElement('div'), pills = document.createElement('div'); tools.className = 'tabs'; pills.className = 'pills';
  const where = p => p && [Math.floor(p.x + O), Math.floor(p.z + O)], inside = c => c && c[0] >= 0 && c[1] >= 0 && c[0] < SIDE && c[1] < SIDE;
  const stroke = c => { if (!inside(c) || act === null || `${c}` === last) return; last = `${c}`; const n = put(g, ...c, act); if (n.join() === g.join()) return; g = n; sound.pluck(act === '.' ? 1 : 2 + c[0]); scene.set(g); panel(); };
  const load = () => { g = [...MAPS[round]]; undo.length = 0; hint = 0; scene = new TreeScene(g, (plane, s) => game.stage.pick(plane, s, {
    down: h => { if (game.locked) return; const c = where(h.point); if (!inside(c)) return; hint = 0; last = ''; undo.push(g); act = g[c[1]][c[0]] === '#' ? '.' : '#'; stroke(c); },
    move: e => stroke(where(game.stage.ground(e, 0.2))), up: () => { act = null; if (undo.at(-1)?.join() === g.join()) undo.pop(); panel(); } })); game.scene(scene); scene.set(g); game.board = scene; panel(); };
  tools.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; sound.tick(); hint = 0; if (b.dataset.k === 'u') { if (undo.length) g = undo.pop(); } else { undo.push(g); g = [...MAPS[round]]; } scene.set(g); panel(); };
  function panel() {
    const t = scene.told, at = t.blocks.map(b => b.at).filter(v => v !== null), N = t.blocks.length;
    pills.innerHTML = `<span class="${at.length === N ? 'ok' : ''}">${at.length} of ${N} hear the tick</span><span class="${t.ok ? 'ok' : ''}">${!at.length ? 'No tick yet' : Math.min(...at) === Math.max(...at) ? `All after ${at[0]} steps` : `After ${Math.min(...at)} to ${Math.max(...at)} steps`}</span>`;
    tools.innerHTML = `<button data-k="u" ${undo.length ? '' : 'disabled'}>Undo</button><button data-k="r">Clear</button>`;
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${hint === 1 ? z.words.hints[0] : TIPS[round]}` : `<b>Chip ${round + 1} of ${MAPS.length}: all memory blocks must hear the tick after the same number of steps.</b> ${t.heard ? 'Tiles that touch are connected. Draw over a wire to remove it.' : 'Draw wires from the start with your finger. Each tile is one step.'}`);
    game.go(t.ok ? 'Let it tick' : at.length < N ? 'Not all blocks hear it' : 'Not at the same moment', t.ok, run); game.alt('Hint', () => game.help(z, n => { hint = n; panel(); }, () => { undo.push(g); g = lay(MAPS[round], ...ANSWERS[round]); hint = 0; scene.set(g); panel(); }));
  }
  async function run() {
    const s = scene, end = s.told.blocks[0].at; game.lock(true);
    for (let i = 0; i < 2; i++) { await game.run(end * 0.11, k => { s.wave = k * end; }); if (game.now !== s) return; s.wave = -1; for (const c of s.cells) if (c.k === 'M') c.pop = 1; sound.pluck(8); await game.run(0.6, () => {}); if (game.now !== s) return; }
    game.lock(false); if (round < MAPS.length - 1) { round++; load(); } else { panel(); done(); }
  }
  game.body(pills, tools); load(); game.probe = () => ({ round, g, ok: scene.told.ok });
}
