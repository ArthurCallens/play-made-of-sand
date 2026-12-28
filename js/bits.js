// Counting with ones and zeros: four switches that are worth 8, 4, 2 and 1, and a screen with the total.
import * as THREE from 'three';
import { BoardScene } from './board.js';
import { empty } from './logic.js';
import { sound } from './sound.js';

const WORTH = [8, 4, 2, 1], GOALS = [3, 5, 10, 15];
export const BITS = { id: 'bits', kind: 'bits', name: 'Ones and zeros', best: 0, words: {
  story: '<p>A wire can only say 1 or 0. So how can a computer work with a number like 5?</p><p>It uses several wires, and it gives each wire a <b>value</b>. The last wire is worth 1, the one before it is worth 2, then 4, and then 8. Each value is twice as large as the one after it. If you add up the values of all wires that are on, you get the number.</p><p>A number that is written with only ones and zeros is called <b>binary</b>. One such 1 or 0 is called a <b>bit</b>.</p>',
  learn: 'With four bits you can make every number from 0 to 15, and there is always exactly one way to do it. With one more bit, you can count twice as far. A computer with 64 bits can count to more than 18 billion billion.' } };

export function bitsLevel(game, done) {
  const lv = { in: WORTH.map(String), out: ['OUT'], num: true, bits: WORTH.map(String), use: [], cases: [] }, on = [0, 0, 0, 0]; let step = 0, hint = false;
  const scene = new BoardScene(game.stage, lv, { on: { start: p => { const k = scene.inputAt(p); if (k) flip(lv.in.indexOf(k)); }, move() {}, end() {} } });
  for (const c of scene.cells) c.pad.visible = c.edge.visible = false;
  // Every switch has as many balls behind it as it is worth.
  const geo = new THREE.SphereGeometry(0.36, 24, 16), lit = new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#ffab00', emissiveIntensity: 0.45, roughness: 0.35 }), dull = new THREE.MeshStandardMaterial({ color: '#5f9d8c', roughness: 0.6 });
  const balls = WORTH.map((n, r) => Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(geo, dull); m.position.set(-3.1 + i * 0.86, 0.36, scene.inputs[r].z); m.castShadow = true; scene.root.add(m); return m; }));
  const strip = document.createElement('div'), pills = document.createElement('div'); strip.className = 'bits'; pills.className = 'pills';
  const total = () => WORTH.reduce((s, w, i) => s + w * on[i], 0);
  function flip(i) { if (game.locked) return; on[i] = 1 - on[i]; sound.pluck(on[i] ? 6 - i : 1); hint = false; panel(); }
  strip.onclick = e => { const b = e.target.closest('button'); if (b) flip(+b.dataset.i); };
  function panel() {
    const n = total(), goal = GOALS[step], used = WORTH.filter((_, i) => on[i]); scene.now = Object.fromEntries(lv.in.map((k, i) => [k, on[i]])); scene.out = { OUT: n }; scene.paint();
    balls.forEach((row, r) => row.forEach(m => { m.material = on[r] ? lit : dull; m.scale.setScalar(on[r] ? 1 : 0.7); }));
    const big = WORTH.find(w => w <= goal);
    game.say(hint ? `<b>Start with the largest value that fits into ${goal}. That is ${big}.</b> ${goal === big ? 'Then you are done.' : `After that, you still need ${goal - big}.`}` : n === goal ? `<b>That is right: ${used.join(' + ')} = ${goal}.</b> In binary you write it as ${on.join('')}.` : `<b>Make the number ${goal}.</b> Tap the switches. Each one adds as much as the number on it.${n ? ` Now you have ${used.length > 1 ? `${used.join(' + ')} = ${n}` : n}.` : ''}`);
    strip.innerHTML = `<div><p>${WORTH.map((w, i) => `<button data-i="${i}" aria-pressed="${!!on[i]}" aria-label="The bit worth ${w}"><b>${on[i]}</b><small>${w}</small></button>`).join('')}</p></div>`;
    pills.innerHTML = GOALS.map((g, i) => `<span class="${i < step ? 'ok' : i === step ? 'live' : ''}">${g}</span>`).join('');
    game.go(n === goal ? (step < GOALS.length - 1 ? 'Next number' : 'I can count now') : n > goal ? 'That is too much' : 'That is not enough yet', n === goal, () => { sound.press(); if (step === GOALS.length - 1) return done(); step++; on.fill(0); panel(); });
    game.alt('Hint', () => { sound.tick(); hint = true; panel(); });
  }
  scene.d = empty(); game.body(pills, strip); game.scene(scene); scene.sync(scene.d); panel(); game.board = scene; game.probe = () => ({ goal: GOALS[step], total: total(), on });
}
