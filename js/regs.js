// Programs for the machine with two registers. It has no jumps: every line runs once, from top to bottom.
import { BoardScene } from './board.js';
import { SPARE_RISC, VERBS, followRegs, levelById, say } from './logic.js';
import { byId, SPARE } from './puzzles.js';
import { sound } from './sound.js';

// goal: the numbers the screen has to show first, one after another.
export const FIB = { id: 'fib', kind: 'regs', name: 'A growing row', best: 0, lines: 8, goal: [1, 2, 3, 5, 8, 13], words: {
  story: '<p>Look at this row of numbers: 1, 2, 3, 5, 8, 13. Every number is the sum of the two numbers before it. It is called the <b>Fibonacci sequence</b>, and you can find it in the spirals of a sunflower.</p><p>To make the next number, you have to remember two numbers at once. That is exactly what your two registers are for.</p><p>This machine has no jumps. It starts at line 0, it does every line once, and it stops after line 7. The screen shows the number that each line writes.</p>',
  ask: '<b>Let the screen show 1, 2, 3, 5, 8 and 13.</b> Tap a line, and choose its order below. A number may stay on the screen for more than one line.',
  hints: ['Put a 1 into both registers first. Then add one register to the other, and after that the other way around. The register that changes always gets the newest number.', 'Line 0: SET R0 1. Line 1: SET R1 1. Line 2: ADD R0 R1. Line 3: ADD R1 R0. Then repeat lines 2 and 3 until you get 13. The last line does not matter.'],
  learn: 'You made a new number at every tick, and you never went to the memory. The two registers took turns: one always held the newest number, and the other one held the number before it. A real program also keeps the numbers it needs most in registers, because the large memory is much slower.', after: 'In the next level you use the same trick to multiply much faster than before.' } };
// tries: the number in R0 at the start, and what the last line has to show.
export const FIVE = { id: 'five', kind: 'regs', name: 'Five times, fast', best: 0, lines: 4, tries: [[1, 5], [2, 10], [3, 15]], words: {
  story: '<p>Your program “Four times” went round in a loop. For 4 × 3 it needed 23 ticks. A modern chip has to do better than that.</p><p>There is a trick. When you add a register to <b>itself</b>, its number doubles. ADD R0 R0 turns 3 into 6, and once more turns it into 12. So 4 × 3 takes only two orders.</p><p>Now you need 5 times a number, and doubling alone never gives you that. The number is already in R0 when the program starts, and R1 starts at 0. You only get four lines.</p>',
  ask: '<b>R0 holds a number. Let the last line show 5 times that number.</b> The program has to work for 1, 2 and 3.',
  hints: ['5 times a number is 4 times that number, plus the number itself. So keep a copy of the number in R1 before you start to double.', 'Line 0: ADD R1 R0. Line 1: ADD R0 R0. Line 2: ADD R0 R0. Line 3: ADD R0 R1.'],
  learn: 'You multiplied by five in four ticks, without a loop. The program that translates code for a real processor uses this trick as well. A block that multiplies works in the same way: it doubles the number again and again, and it adds the right ones together.', after: 'You started with one atom in a piece of sand. Now you have registers next to your ALU, as every modern chip has.' } };
export const fits = (task, values) => { const seen = values.filter((n, i) => n !== values[i - 1]); return task.goal.every((n, i) => n === seen[i]); };

export function regsProgram(game, task) {
  const S = game.save, W = task.words, d = structuredClone(S.done.risc || SPARE_RISC), P = structuredClone([S.drafts[task.id], S.done[task.id]].find(Array.isArray) || Array(task.lines).fill([0, 0, 0])), lv = { ...levelById.risc, program: P }, r = d.chips.indexOf('regs');
  let at = 0, live = -1, hint = 0, note = '', busy = false;
  const scene = new BoardScene(game.stage, lv, { own: { z: byId.nand, d: S.done.nand || SPARE }, on: { start() {}, move() {}, end() {} } });
  const held = document.createElement('div'), list = document.createElement('div'), edit = document.createElement('div'); held.className = 'pills places'; list.className = 'lines'; list.style.gridTemplateRows = `repeat(${Math.ceil(task.lines / 2)}, 1fr)`; edit.className = 'edit';
  const reset = (first = task.tries?.[0][0] || 0) => scene.state({ still: 1 }, { [`${r}:2`]: first }, false);
  const showRegs = (a = scene.v[`${r}:2`] || 0, b = scene.v[`${r}:3`] || 0) => { held.innerHTML = `<span>R0: <b>${a}</b></span><span>R1: <b>${b}</b></span>`; };
  list.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; at = +b.dataset.i; note = ''; sound.tick(); panel(); };
  edit.onclick = e => {
    const b = e.target.closest('button'); if (!b || game.locked) return; const p = P[at] = [...P[at]], { o, d: to, r: by, n } = b.dataset;
    if (o) { p[0] = +o; if (p[0]) p[2] %= 2; } else if (to) p[1] = +to; else if (by) p[2] = +by; else p[2] = (p[2] + +n + 16) % 16;
    hint = 0; note = ''; sound.pluck(p[2] % 9); S.drafts[task.id] = P; game.store(); reset(); panel();
  };
  const tab = (key, v, text, on, label) => `<button data-${key}="${v}" aria-pressed="${on}" aria-label="${label}">${text}</button>`;
  function panel() {
    if (!busy) showRegs(); list.innerHTML = P.map((p, i) => `<button data-i="${i}" aria-pressed="${i === at}" class="${i === live ? 'live' : ''}"><small>${i}</small>${say(p)}</button>`).join('');
    const [o, to, n] = P[at], pick = (key, now, label) => `<div class="tabs">${[0, 1].map(k => tab(key, k, `R${k}`, k === now, `${label} R${k}`)).join('')}</div>`;
    edit.innerHTML = `<div class="order"><div class="tabs">${VERBS.map((t, k) => tab('o', k, t, k === o, t)).join('')}</div>${pick('d', to, 'Change')}${o ? pick('r', n, 'Add') : `<div class="step"><button data-n="-1" aria-label="One less">−</button><output>${n}</output><button data-n="1" aria-label="One more">+</button></div>`}</div>`;
    if (busy) return; game.say(hint ? `<b>Hint ${hint} of 2.</b> ${W.hints[hint - 1]}` : note || W.ask); game.go('Run the program', true, run); game.alt('Hint', () => game.help(task, n => { hint = n; panel(); }));
  }
  async function run() {
    busy = true; hint = 0; note = ''; game.lock(true); let fail = '';
    for (const [first, want] of task.tries || [[0, null]]) {
      const plan = followRegs(P, [first]), shown = []; let v = reset(first).v, before = [first, 0];
      for (const s of plan) {
        const [o, to, n] = P[s.at]; live = s.at; v = scene.state(s.at ? {} : { still: 1 }, v).v; shown.push(scene.out.OUT); showRegs(...before); panel(); if (!game.hurry) sound.tick();
        game.say(`${want ? `<b>R0 starts with ${first}, so the answer must be ${want}.</b> ` : ''}Line ${s.at} says ${say(P[s.at])}. ${o ? `The ALU adds ${before[to]} + ${before[n]}, and R${to} becomes ${scene.out.OUT}.` : `R${to} becomes ${scene.out.OUT}.`}`);
        await game.run(want ? 0.75 : 0.9, () => {}); if (game.now !== scene) return; before = s.regs; showRegs(...before);
      }
      if (want ? shown.at(-1) !== want : !fits(task, shown)) { const seq = shown.filter((x, i) => x !== shown[i - 1]); fail = want ? `<b>With ${first} in R0, the last line showed ${shown.at(-1)}.</b> It should be ${want}, because 5 × ${first} = ${want}.` : `<b>The screen showed ${seq.join(', ')}.</b> It should start with ${task.goal.join(', ')}.`; break; }
      sound.pluck(7);
    }
    live = -1; busy = false; game.lock(false); reset(); if (!fail) { panel(); return game.codeResults(P, task); } note = fail; panel();
  }
  scene.d = d; game.body(held, list, edit); game.scene(scene); scene.sync(d); reset(); panel(); game.probe = () => P; game.board = scene;
}
