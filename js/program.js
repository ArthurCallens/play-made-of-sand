// The last levels: write a program, and let the player's own processor run it.
import { BoardScene } from './board.js';
import { ORDERS, SHORT, SPARE_BIG, SPARE_CPU, follow, levelById } from './logic.js';
import { byId, SPARE } from './puzzles.js';
import { sound } from './sound.js';

const NONE = [0, 0];
// goal: the numbers the screen has to show, one after another. After the last one it has to stay there.
export const HELLO = { id: 'hello', kind: 'code', name: 'Your first program', best: 0, goal: [5, 8, 6], words: {
  story: '<p>You built a processor. Now you tell it what to do. Writing a list of orders for a processor is called <b>programming</b>, and that is what people do all day to make games, websites and apps.</p><p>The processor starts at line 0 with a total of 0, and it goes down one line at every tick. For this program you need three orders. <b>ADD</b> adds a number to the total. <b>SUB</b> subtracts a number from it. <b>JUMP</b> goes to another line.</p><p>A processor cannot stop. When it has finished, you have to keep it busy with a line that jumps to itself. In the picture, line 3 does that.</p>',
  ask: '<b>Let the screen show 5, then 8, then 6, and then stay at 6.</b> Tap a line, and choose its order and number below.',
  hints: ['The total starts at 0. What do you have to add to get 5? And what do you have to add or subtract after that to get 8, and then 6?', 'Line 0: ADD 5. Line 1: ADD 3. Line 2: SUB 2. Line 3: JUMP to line 3.'],
  learn: 'You wrote a program, and the chip that you built yourself followed it. It read your orders one by one, and it did exactly what they say.' } };
export const CODE = { id: 'code', kind: 'code', name: 'Again and again', best: 0, goal: [9, 8, 7, 6, 5, 4, 3, 2, 1, 0], words: {
  story: '<p>Your first program did every line once. But a computer is only useful because it can repeat things. In this level, the screen has to show ten different numbers, and you only have eight lines.</p><p>The answer is a <b>loop</b>: a part of the program that runs again and again. For that you use the order <b>IF≠0</b>. It jumps to another line, but only when the total is not zero. When the total is zero, the processor simply goes on to the next line.</p>',
  ask: '<b>Let the screen count down from 9 to 0, and then stay at 0.</b> Tap a line to change it.',
  hints: ['A processor cannot stop, but a line that jumps to itself keeps it busy forever. That is how you let it stay at 0.', 'Line 0: ADD 9. Line 1: SUB 1. Line 2: IF≠0 go to line 1. Line 3: JUMP to line 3.'],
  learn: 'You wrote a program with a loop in it, and your own processor followed it. Everything a computer does, from a chat message to a film, is a list of orders like this one, only much longer.' } };
// tries: what is in place 0 of the memory at the start, and what the screen has to show in the end.
export const TIMES = { id: 'times', kind: 'code', name: 'Four times', best: 0, lines: 12, tries: [[1, 4], [2, 8], [3, 12]], words: {
  story: '<p>Your chip can add, but it cannot multiply. You do not need a new block for that, because a program can do it. 4 × 3 is the same as 4 + 4 + 4: you add 4, and you do that three times.</p><p>To do that, the processor has to remember <b>two</b> numbers at once: the answer so far, and how many times it still has to add. Without a memory that was impossible. Now you give each of them its own place.</p><p>This program must work for <b>any</b> number. When it starts, there is already a number in place 0 of the memory. The game tries your program three times, each time with another number in that place.</p>',
  ask: '<b>Place 0 holds a number. Show 4 times that number, and then stay there.</b> Use place 1 for the answer.',
  hints: ['Go round in a loop. In each round, you load the answer, add 4 and store it. Then you load the number from place 0, subtract 1 and store it. As long as it is not zero, you go round again.', 'Line 0: LOAD 1. Line 1: ADD 4. Line 2: STORE 1. Line 3: LOAD 0. Line 4: SUB 1. Line 5: STORE 0. Line 6: IF≠0 go to line 0. Line 7: LOAD 1. Line 8: JUMP to line 8.'],
  learn: 'Your chip can multiply, although nobody built a multiplier into it. You wrote one program that works for every number you give it. The first home computers could not multiply either, so they used programs for it too. That is slow, so modern chips have a separate block for it.' } };
// Being the translator: from the code that people write to the orders of the processor.
export const COMPILE = { id: 'compile', kind: 'code', name: 'Be the translator', best: 0, lines: 12, tries: [[0, 9], [1, 2], [2, 6], [5, 9]], why: (x, want) => `When x is ${x}, the code shows ${x > 1 ? `${x} + 4 = ${want}` : want}.`, words: {
  story: '<p>Most programmers never write ADD or JUMP. They write in a language that looks more like English, such as Python or C. This is a small piece of such code:</p><p class="code">if x = 0: show 9<br>else if x = 1: show 2<br>else: show x + 4</p><p>The processor does not understand a word of it. It has no order for “else”. So another program has to turn this code into orders first, and that program is called a <b>compiler</b>.</p><p>Today you are the compiler. The number x is in place 0 of the memory. To show a number, put it in the total, and stay there with a line that jumps to itself.</p>',
  ask: '<b>Write orders that do the same as the code: x = 0 shows 9, x = 1 shows 2, and any other x shows x + 4.</b> The number x is in place 0.',
  hints: ['IF≠0 is your only way to choose. So first test if x is 0. After that, subtract 1. If the total is 0 now, then x was 1.', 'Line 0: LOAD 0. Line 1: IF≠0 go to line 4. Line 2: ADD 9. Line 3: JUMP to line 3. Line 4: SUB 1. Line 5: IF≠0 go to line 8. Line 6: ADD 2. Line 7: JUMP to line 7. Line 8: ADD 5. Line 9: JUMP to line 9.'],
  learn: 'Three lines of code became ten orders, and each order is a row of ones and zeros. That is how every app is made. A large app has millions of lines of code, and the compiler turns them into orders in a few minutes.',
  after: 'Did you notice that line 8 adds 5, and not 4? You had already subtracted 1 there. Good compilers find tricks like that all the time.' } };
export const goodRun = (shown, goal) => shown.filter((n, i) => n !== shown[i - 1]).join() === goal.join() && shown.slice(-5).every(n => n === goal.at(-1));

export function program(game, task) {
  const S = game.save, W = task.words, GOAL = task.goal || [], end = GOAL.at(-1), LINES = task.lines || 8, base = levelById[task.tries ? 'big' : 'cpu'], cpu = structuredClone(S.done[base.id] || (task.tries ? SPARE_BIG : SPARE_CPU)), lv = { ...base, program: structuredClone([S.drafts[task.id], S.done[task.id]].find(Array.isArray) || [task.tries ? NONE : [0, 3], ...Array(LINES - 1).fill(NONE)]) }, P = lv.program;
  let at = 0, live = -1, hint = 0, note = '', busy = false;
  const scene = new BoardScene(game.stage, lv, { own: { z: byId.nand, d: S.done.nand || SPARE }, on: { start() {}, move() {}, end() {} } });
  const list = document.createElement('div'), edit = document.createElement('div'); list.className = `lines ${LINES > 8 ? 'long tight' : ''}`; edit.className = 'edit';
  const keep = () => { S.drafts[task.id] = P; game.store(); }, ram = cpu.chips.indexOf('ram'), begin = first => (task.free ? (S.places ||= {})[task.id] ||= [0, 0, 0, 0] : [first ?? 0].flat()), reset = (first = task.tries?.[0][0]) => scene.state({}, task.tries ? Object.fromEntries(begin(first).map((n, i) => [`${ram}:${i + 1}`, n])) : {}, false), store = document.createElement('div'); store.className = 'pills places'; store.hidden = !task.tries;
  const showMem = () => { if (task.tries) store.innerHTML = [0, 1, 2, 3].map(i => { const t = `Place ${i}: <b>${scene.v[`${ram}:${i + 1}`] || 0}</b>`; return task.free ? `<button data-p="${i}">${t}</button>` : `<span>${t}</span>`; }).join(''); };
  const words = ([o, n]) => (o < 2 || o > 3 ? `${SHORT[o]} ${n}` : `${SHORT[o]} → ${n}`);
  list.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; at = +b.dataset.i; note = ''; sound.tick(); panel(); };
  edit.innerHTML = `<div class="tabs">${SHORT.slice(0, task.tries ? 6 : 4).map((s, o) => `<button data-o="${o}" aria-label="${ORDERS[o]}">${s}</button>`).join('')}</div><div class="step"><button data-n="-1" aria-label="One less">−</button><output></output><button data-n="1" aria-label="One more">+</button></div>`;
  edit.onclick = e => { const b = e.target.closest('button'); if (!b || game.locked) return; const line = P[at] = [...P[at]]; if (b.dataset.o) { line[0] = +b.dataset.o; line[1] = Math.min(line[1], top(line[0]) - 1); } else { const t = top(line[0]); line[1] = (line[1] + +b.dataset.n + t) % t; } hint = 0; note = ''; sound.pluck(line[1] % 9); keep(); reset(); panel(); };
  const top = o => (o > 3 ? 4 : o > 1 ? LINES : 16);
  function panel() {
    showMem(); list.innerHTML = P.map((p, i) => `<button data-i="${i}" aria-pressed="${i === at}" class="${i === live ? 'live' : ''}"><small>${i}</small>${words(p)}</button>`).join('');
    const [o, n] = P[at]; for (const b of edit.querySelectorAll('[data-o]')) b.setAttribute('aria-pressed', +b.dataset.o === o); edit.querySelector('output').textContent = o > 3 ? `Place ${n}` : o < 2 ? `Number ${n}` : `Go to line ${n}`;
    if (busy) return; if (task.free) { game.say(note || W.ask); game.go('Run the program', true, runFree); return game.alt('Workshop', () => { sound.press(); game.shop(); }); }
    game.say(hint ? `<b>Hint ${hint} of 2.</b> ${W.hints[hint - 1]}` : note || W.ask); game.go('Run the program', true, run); game.alt('Hint', () => game.help(task, n => { hint = n; panel(); }));
  }
  store.onclick = e => { const b = e.target.closest('[data-p]'); if (!b || game.locked) return; const m = begin(); m[+b.dataset.p] = (m[+b.dataset.p] + 1) % 16; sound.pluck(m[+b.dataset.p] % 9); note = ''; game.store(); reset(); panel(); };
  // In the workshop, the program simply runs until it stays at one line.
  async function runFree() {
    busy = true; note = ''; game.lock(true); const plan = follow(P, 200, begin()); let v = reset().v, end = null; panel();
    for (const { o, n, at: line } of plan) { live = line; v = scene.state({}, v).v; panel(); if (!game.hurry) sound.tick(); game.say(`Line ${line} says <b>${words([o, n])}</b>. The total is ${scene.out.OUT}.`); await game.run(0.24, () => {}); if (game.now !== scene) return; if (o === 2 && n === line) { end = scene.out.OUT; break; } }
    live = -1; busy = false; game.lock(false); note = end === null ? '<b>After 200 ticks it was still running.</b> A program ends when a line jumps to itself.' : `<b>It stopped, and the screen shows ${end}.</b>`; sound.pluck(7); panel(); showMem();
  }
  // Runs the program once for every number in place 0.
  async function runTries() {
    busy = true; hint = 0; note = ''; game.lock(true); let fail = null;
    for (const [first, want] of task.tries) {
      const plan = follow(P, 150, [first].flat()), here = Array.isArray(first) ? `${first[0]} in place 0 and ${first[1]} in place 1` : `${first} in place 0`; let v = reset(first).v, last = null; panel();
      for (const { o, n, at: line } of plan) {
        live = line; v = scene.state({}, v).v; panel(); if (!game.hurry) sound.tick(); game.say(`<b>With ${here}, the answer must be ${want}.</b> Line ${line} says ${words([o, n])}. The total is ${scene.out.OUT}.`);
        await game.run(0.16, () => {}); if (game.now !== scene) return; if (o === 2 && n === line) { last = scene.out.OUT; break; }
      }
      if (last !== want) { fail = last === null ? `With ${here}, the program never came to an end.</b> Finish with a line that jumps to itself.` : `With ${here}, the screen stopped at ${last}.</b> It should be ${want}. ${task.why ? task.why(first, want) : `4 × ${first} = ${want}.`}`; break; }
      sound.pluck(7);
    }
    live = -1; busy = false; game.lock(false); if (!fail) { panel(); return game.codeResults(P, task); } note = `<b>${fail}`; reset(); panel();
  }
  async function run() {
    if (task.tries) return runTries();
    busy = true; hint = 0; note = ''; game.lock(true); const plan = follow(P, 60); let v = reset().v; const shown = [];
    for (let i = 0; i < plan.length; i++) {
      live = plan[i].at; v = scene.state({}, v).v; shown.push(scene.out.OUT); panel(); if (!game.hurry) sound.tick(); const { o, n, at: line } = plan[i], stays = o === 2 && n === line;
      const seq = shown.filter((x, k) => x !== shown[k - 1]).slice(-11); game.say(`<b>Tick ${i + 1}.</b> Line ${line} says ${words([o, n])}. The screen has shown: ${seq.join(', ')}.`);
      await game.run(0.34, () => {}); if (game.now !== scene) return; if (stays) { for (let k = 0; k < 5; k++) shown.push(scene.out.OUT); break; }
    }
    live = -1; busy = false; game.lock(false); const seq = shown.filter((x, k) => x !== shown[k - 1]);
    if (goodRun(shown, GOAL)) { panel(); return game.codeResults(P, task); }
    note = `<b>The screen showed ${seq.slice(0, 12).join(', ')}${seq.length > 12 ? ' and so on' : ''}.</b> ${seq.join() === GOAL.join() ? `That is almost right, but it has to stay at ${end}. Let the last line jump to itself.` : `It should show ${GOAL.length > 4 ? `9, 8, 7 and so on, down to ${end}` : GOAL.join(', ')}, and then stay there.`}`; panel();
  }
  scene.d = cpu; game.body(store, list, edit); game.scene(scene); scene.sync(cpu); reset(); panel(); game.probe = () => P; game.board = scene;
}
