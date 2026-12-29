// The practice levels: short ones, right before a level where several new things come together. Pure data: no DOM, no three.js.
// warm marks them. They do not count for a finished course, and the player may skip them.
const bit = x => (x ? 1 : 0), num = x => ((x % 16) + 16) % 16;
const all = (names, f, text) => Array.from({ length: 1 << names.length }, (_, k) => { const now = Object.fromEntries(names.map((n, i) => [n, k >> (names.length - 1 - i) & 1])); return { now, want: f(now), ...(text && { text: text(now) }) }; });
const list = (names, rows, f, text) => rows.map((r, i) => { const now = Object.fromEntries(names.map((n, k) => [n, r[k]])); return { now, want: f(now, i), ...(text && { text: text(now, i) }) }; });
const keep = (start, f) => { let q = start; return now => { const [next, want] = f(q, now); q = next; return want; }; };
const book = () => { const page = [0, 0, 0, 0]; let n = 0; return ({ N, W, A }) => { if (W) { page[n++ % 4] = N; return {}; } return { OUT: page[A] }; }; };
const row = () => { let q = [0, 0]; return ({ D }) => { const want = { X: D, Y: q[0], Z: q[1] }; q = [D, q[0]]; return want; }; };
const READ = [[0, 5], [0, 2], [0, 9], [0, 1]], OBEY = [[0, 5], [1, 2], [0, 4], [1, 1]];

export const PRACTICE = [
  // ---- the processor ----
  { id: 'asblock', name: 'Your gate as a block', in: ['A', 'B'], out: ['L'], use: ['nand'], cases: all(['A', 'B'], x => ({ L: 1 - (x.A & x.B) })), best: 1 },
  { id: 'guard', name: 'The safe', in: ['A', 'B', 'C'], out: ['L'], use: ['nand', 'inv', 'and', 'or'], cases: all(['A', 'B', 'C'], x => ({ L: (x.A | x.B) & x.C })), best: 3 },
  { id: 'oddone', name: 'Three light switches', in: ['A', 'B', 'C'], out: ['L'], use: ['and', 'or', 'xor'], cases: all(['A', 'B', 'C'], x => ({ L: x.A ^ x.B ^ x.C })), best: 8 },
  { id: 'door', name: 'Two exits', in: ['D', 'S'], out: ['X', 'Y'], use: ['nand', 'inv', 'and', 'or'], cases: all(['D', 'S'], x => ({ X: x.D & (1 - x.S), Y: x.D & x.S })), best: 4 },
  { id: 'stay', name: 'It stays on', in: ['A'], out: ['L'], use: ['nand', 'inv', 'and', 'or'], steps: true, cases: list(['A'], [[0], [1], [0], [1], [0]], keep(0, (q, { A }) => [q | A, { L: q | A }])), best: 3 },
  { id: 'spots', name: 'Two memories', in: ['D', 'A', 'B'], out: ['X', 'Y'], use: ['mem', 'and', 'or'], steps: true, cases: list(['D', 'A', 'B'], [[1, 1, 0], [0, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [0, 0, 0]], keep([0, 0], ([x, y], { D, A, B }) => { const q = [A ? D : x, B ? D : y]; return [q, { X: q[0], Y: q[1] }]; })), best: 8 },
  { id: 'queue3', name: 'One tick later', in: ['D'], out: ['X', 'Y', 'Z'], use: ['flip', 'inv'], tick: true, cases: list(['D'], [[1], [0], [0], [1], [1], [0]], row()), best: 27 },
  { id: 'addthree', name: 'Wires for numbers', in: ['A', 'B', 'C'], bits: [], out: ['OUT'], num: true, use: ['plus'], cases: list(['A', 'B', 'C'], [[1, 2, 3], [4, 4, 4], [9, 0, 1], [7, 5, 2]], x => ({ OUT: x.A + x.B + x.C })), best: 72 },
  { id: 'lastsum', name: 'This one and the last one', in: ['N'], bits: [], out: ['OUT'], num: true, use: ['plus', 'box'], tick: true, cases: list(['N'], [[3], [4], [2], [0], [5]], keep(0, (q, { N }) => [N, { OUT: N + q }])), best: 108 },
  { id: 'oneof3', name: 'One of three numbers', in: ['A', 'B', 'C', 'S', 'T'], bits: ['S', 'T'], out: ['OUT'], num: true, use: ['pick'], cases: list(['A', 'B', 'C', 'S', 'T'], [[3, 7, 12, 0, 0], [3, 7, 12, 1, 0], [3, 7, 12, 0, 1], [3, 7, 12, 1, 1], [9, 4, 1, 0, 0], [9, 4, 1, 1, 0]], x => ({ OUT: x.T ? x.C : x.S ? x.B : x.A })), best: 32 },
  { id: 'reader', name: 'Reading line by line', in: [], out: ['OUT'], num: true, use: ['rom', 'pc'], tick: true, program: READ, cases: READ.map(([, n], i) => ({ now: i ? {} : { still: 1 }, want: { OUT: n }, text: `line ${i}` })), best: 88 },
  { id: 'obey', name: 'Orders without a jump', in: [], out: ['OUT'], num: true, use: ['rom', 'pc', 'alu', 'reg', 'decode'], tick: true, program: OBEY, cases: OBEY.map(([o, n], i) => ({ now: {}, want: { OUT: [5, 3, 7, 6][i] }, text: `${['ADD', 'SUB'][o]} ${n}` })), best: 222 },
  { id: 'sumregs', name: 'Two registers, one answer', in: ['N', 'D'], bits: ['D'], out: ['OUT'], num: true, use: ['regs', 'plus', 'one'], tick: true, cases: list(['N', 'D'], [[5, 0], [3, 1], [2, 0], [9, 1], [6, 0]], keep([0, 0], (q, { N, D }) => { const r = [...q]; r[D] = N; return [r, { OUT: r[0] + r[1] }]; })), best: 173 },
  { id: 'same', name: 'The same as last time?', in: ['T'], bits: [], out: ['H'], num: true, use: ['box', 'alu', 'zero', 'one', 'flip'], tick: true, cases: list(['T'], [[5], [5], [9], [9], [9], [2]], keep(0, (q, { T }) => [T, { H: bit(q === T) }])), best: 131 },
  // ---- modern chips ----
  { id: 'heard', name: 'Did they call me?', in: ['CALL', 'ME'], bits: [], out: ['L'], num: true, use: ['alu', 'zero', 'one', 'flip', 'or'], tick: true, cases: list(['CALL', 'ME'], [[3, 6], [6, 6], [9, 6], [1, 6], [6, 6]], keep(0, (q, { CALL, ME }) => { const s = q | bit(CALL === ME); return [s, { L: s }]; }), x => `CALL ${x.CALL}`), best: 98 },
  // ---- the graphics chip ----
  { id: 'smallest', name: 'The smaller number', in: ['A', 'B'], bits: [], out: ['OUT'], num: true, use: ['less', 'pick'], cases: list(['A', 'B'], [[3, 8], [9, 2], [5, 5], [0, 15], [12, 11]], x => ({ OUT: Math.min(x.A, x.B) })), best: 40 },
  { id: 'corner', name: 'Right and below', in: ['X', 'Y', 'L', 'T'], bits: [], out: ['OUT'], num: true, use: ['less', 'nand', 'inv', 'and', 'or'], cases: list(['X', 'Y', 'L', 'T'], [[5, 6, 3, 4], [2, 6, 3, 4], [5, 3, 3, 4], [3, 4, 3, 4], [1, 1, 3, 4], [9, 9, 8, 9]], x => ({ OUT: bit(x.X >= x.L && x.Y >= x.T) }), x => `X ${x.X}, Y ${x.Y}`), best: 52 },
  { id: 'double', name: 'Double and triple', in: ['N'], bits: [], out: ['X', 'Y'], num: true, use: ['plus'], cases: list(['N'], [[1], [2], [5], [4]], ({ N }) => ({ X: 2 * N, Y: 3 * N })), best: 72 },
  { id: 'lap', name: 'Round and round', in: ['LEN'], bits: [], out: ['OUT'], num: true, use: ['one', 'plus', 'less', 'pick', 'box'], tick: true, cases: list(['LEN'], [[3], [3], [3], [3], [3], [3]], keep(0, (q, { LEN }) => { const n = q + 1 < LEN ? q + 1 : 0; return [n, { OUT: n }]; }), (_, i) => `tick ${i + 1}`), best: 112 },
  // ---- the working memory ----
  { id: 'since', name: 'How long ago?', in: ['R'], bits: ['R'], out: ['OUT'], num: true, use: ['one', 'plus', 'pick', 'box'], tick: true, cases: list(['R'], [[0], [0], [0], [1], [0], [1], [0], [0]], keep(0, (q, { R }) => { const n = R ? 0 : num(q + 1); return [n, { OUT: n }]; })), best: 88 },
  { id: 'flipback', name: 'Turn it back', in: ['A', 'P', 'Q'], out: ['L'], use: ['nand', 'inv', 'and', 'or', 'xor'], cases: all(['A', 'P', 'Q'], x => ({ L: x.A ^ (x.P & x.Q) })), best: 6 },
  // ---- storage ----
  { id: 'missing', name: 'One lost bit', in: ['A', 'B', 'P', 'X'], out: ['L'], use: ['nand', 'inv', 'and', 'or', 'xor', 'mux'], cases: [[0, 0], [0, 1], [1, 0], [1, 1]].flatMap(([a, b]) => [0, 1].map(X => ({ now: { A: X ? 0 : a, B: b, P: a ^ b, X }, want: { L: a }, text: `${X ? '?' : a} ${b} · ${a ^ b}` }))), best: 7 },
  { id: 'tally', name: 'Count only sometimes', in: ['G'], bits: ['G'], out: ['OUT'], num: true, use: ['plus', 'box'], tick: true, cases: list(['G'], [[1], [0], [1], [1], [0], [1]], keep(0, (q, { G }) => [q + G, { OUT: q + G }])), best: 72 },
  { id: 'notebook', name: 'The next empty page', in: ['N', 'A', 'W'], bits: ['W'], out: ['OUT'], num: true, use: ['pages', 'plus', 'box', 'pick'], tick: true, cases: list(['N', 'A', 'W'], [[5, 0, 1], [9, 0, 1], [0, 0, 0], [0, 1, 0], [7, 0, 1], [0, 2, 0]], book()), best: 88 },
  // ---- the motherboard ----
  { id: 'polite', name: 'You first', in: ['A', 'B'], out: ['X', 'Y'], use: ['nand', 'inv', 'and', 'or'], cases: all(['A', 'B'], x => ({ X: x.A, Y: x.B & (1 - x.A) })), best: 3 },
  { id: 'edge', name: 'Only the first tick', in: ['A'], out: ['L'], use: ['flip', 'nand', 'inv', 'and'], tick: true, cases: list(['A'], [[0], [1], [1], [1], [0], [1], [0]], keep(0, (q, { A }) => [A, { L: A & (1 - q) }])), best: 21 },
  // ---- software ----
  { id: 'whichkey', name: 'Three keys, two wires', in: ['K1', 'K2', 'K3'], out: ['2', '1'], use: ['nand', 'inv', 'and', 'or'], cases: list(['K1', 'K2', 'K3'], [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]], x => ({ 2: x.K2 | x.K3, 1: x.K1 | x.K3 }), x => (x.K1 ? 'key 1' : x.K2 ? 'key 2' : x.K3 ? 'key 3' : 'no key')), best: 5 },
  { id: 'twoapps', name: 'A turn for everybody', in: ['A', 'B'], bits: [], out: ['OUT'], num: true, use: ['flip', 'inv', 'pick'], tick: true, cases: list(['A', 'B'], [[3, 9], [3, 9], [4, 9], [4, 8], [5, 8], [5, 7]], keep(0, (q, { A, B }) => [1 - q, { OUT: q ? B : A }])), best: 26 },
];
for (const l of PRACTICE) l.warm = true;

export const PRACTICE_WORDS = {
  asblock: {
    story: '<p>Your NAND drawing is now a small <b>block</b>. In this short level you only learn how to use the board.</p><p>A block has round pins. On its left are the <b>inputs</b>, where a 1 or a 0 goes in. On its right is the <b>output</b>, where the answer comes out. A bright wire carries a 1, and a dark wire carries a 0.</p>',
    ask: '<b>Let your NAND work with the two buttons.</b> Tap an empty place to put down the block. Then drag from pin to pin to make wires.', f: 'The lamp is off only when A and B are both 1', why: 'This is exactly what you drew in the last level. The block does the same thing, but you do not see the silicon anymore.',
    hints: ['You need one block and three wires: two that go in, and one that comes out.', 'Drag from button A to the upper pin on the left, and from button B to the lower one. Then drag from the pin on the right to the lamp.'],
    learn: 'That is all you need to know about the board. You put down blocks, and you connect them with wires. Tap a button to press it, and look at what the wires do.' },
  guard: {
    story: '<p>You know NOT, AND and OR. Now you use two of them together, with three buttons.</p><p>A bank has a safe. The director has button A and the assistant has button B. The guard at the door has button C. The safe may only open when the guard agrees, and when at least one of the other two is there.</p>',
    ask: '<b>The lamp must shine when C is pressed together with A, with B, or with both.</b>', f: '(A or B) and C', why: 'A sentence with “and” and “or” becomes a circuit with an AND and an OR. The part between brackets comes first.',
    hints: ['Start with the two people for whom one is enough. Which block gives a 1 when at least one input is a 1?', 'Put A and B into an OR. Put the answer of the OR and button C into an AND. The AND goes to the lamp.'],
    learn: 'You translated a rule into blocks, word for word. This always works. It can also be done with only three NAND gates, if you would like to look for that.' },
  oddone: {
    story: '<p>In some houses, one lamp in the stairs has a switch on every floor. Each switch turns the lamp over: from off to on, or from on to off.</p><p>You have already made this for two switches. That block is called <b>XOR</b>, and it gives a 1 when its two inputs are different. Now there are three floors.</p>',
    ask: '<b>Every button that you press must turn the lamp over.</b> So the lamp shines when one button is pressed, or all three.', f: 'An odd number of buttons gives a 1', why: 'XOR turns its first input over when the second input is a 1. So with one more XOR, one more button can turn the lamp over.',
    hints: ['Make it for A and B first. Then think of the answer as if it were one switch.', 'Put A and B into an XOR. Put its answer and C into a second XOR, and connect that one to the lamp.'],
    learn: 'XOR tells you whether the number of ones is odd. In the next level, this is exactly the right digit of a sum of three ones.' },
  door: {
    story: '<p>In the next level you will choose between two signals. First you do the opposite: you have one signal, and you choose where it goes.</p><p>An AND block works like a <b>door</b>. One input is the signal, and the other input opens the door. While the door is open, the signal goes through. While it is closed, the answer is always 0.</p>',
    ask: '<b>D must go to lamp X while S is released, and to lamp Y while S is pressed.</b> The other lamp stays off.', f: 'X = D and not S. Y = D and S.', why: 'One door must be open when S is 1, and the other one when S is 0. So one of them has to listen to the opposite of S.',
    hints: ['You need two doors, so you need two AND blocks. D goes to both of them.', 'Connect S to the AND of lamp Y. Connect S to a NOT, and the NOT to the AND of lamp X.'],
    learn: 'A NOT and two doors: so one button can open one road and close the other. You will find this idea inside nearly every block from here on.' },
  stay: {
    story: '<p>All circuits until now forgot everything at once. When you released the button, the answer was gone.</p><p>A circuit can remember when you lead its <b>output back to its own input</b>. Then it keeps telling itself what the answer was. Here the situations come one after another, so what happened before matters.</p>',
    ask: '<b>The lamp is off at first. As soon as A has been pressed once, it must stay on forever.</b>', f: 'On = A is pressed now, or it was already on', why: 'The wire that goes back tells the block what the lamp was doing a moment ago. Without that wire, it cannot know.',
    hints: ['The rule has the word “or” in it. One input is button A. What should the other input be?', 'Put down one OR. Connect A to one input. Drag a wire from its output to the lamp, and another one from its output back to its own second input.'],
    learn: 'One wire that goes back is enough to remember something. But this circuit can never forget again. In the next level you give it a second button, to switch it off.' },
  spots: {
    story: '<p>You have a new block: <b>MEMORY</b>. It holds one bit. While its input W is 1, it copies its input D. While W is 0, it does not listen and keeps what it has.</p><p>Now you use two of them next to each other. They hear the same D, but each of them has its own button.</p>',
    ask: '<b>Lamp X must take over D while A is pressed. Lamp Y must take over D while B is pressed.</b> Otherwise they keep what they had.', f: 'One shared D, and a W for each memory', why: 'The new bit goes to all memories at the same time. Only the one that hears “write” takes it in.',
    hints: ['Each lamp needs its own MEMORY block.', 'Connect D to the upper input of both MEMORY blocks. Connect A to W of the first one, and B to W of the second one. Then connect each block to its lamp.'],
    learn: 'This is how every memory works: the data goes to all places, and only one place gets the signal to write. A memory of a computer does this with billions of places.' },
  queue3: {
    story: '<p>You have a new block: <b>TICK</b>. It passes its input on, but only at the next tick of the clock. All TICK blocks take their step at exactly the same moment.</p><p>When you put several of them in a row, a bit moves one block further at every tick, like people who move up in a line. So one TICK block knows the bit of this tick, two of them also know the bit of one tick ago, and three of them know the bit of two ticks ago.</p>',
    ask: '<b>Lamp X shows D after this tick. Lamp Y shows what X was one tick earlier, and lamp Z shows what Y was one tick earlier.</b>', f: 'Three TICK blocks in a row', why: 'At a tick, every block takes in what stands in front of it at that moment. So the second block gets the old value of the first one, and not the new one.',
    hints: ['One TICK block gives you X. Where can the second one get the old value of X?', 'Connect D to the first TICK, the first TICK to the second, and the second to the third. The three outputs go to X, Y and Z.'],
    learn: 'This is called a shift register. It remembers the last three bits. You will use it to send numbers over one wire, and to guess what a program is going to do.' },
  addthree: {
    story: '<p>From now on, a wire can carry a <b>whole number</b> from 0 to 15. In reality this is a bundle of four thin wires, one for each bit. The board draws them as one thick wire, and the small number next to it tells you what goes through.</p><p>The <b>ADD</b> block adds two of those numbers. Inside, it is made of the four FULL blocks that you have just seen.</p>',
    ask: '<b>Show A + B + C on the screen.</b> Tap a button with a number to make it 1 larger.', f: 'A + B + C = (A + B) + C', why: 'One ADD block can only add two numbers. But its answer is also a number, so it can go into another ADD block.',
    hints: ['You need two ADD blocks. The first one takes A and B.', 'Connect A and B to the first ADD. Connect its answer and C to the second ADD, and the second ADD to the screen.'],
    learn: 'You now build with numbers instead of bits. Nothing else has changed: every thick wire is still four thin ones, and every block is still made of your own NAND gates.' },
  lastsum: {
    story: '<p>You have a new block: <b>BOX</b>. It is a TICK block for whole numbers. At every tick, it takes in the number on its input, and it shows that number until the next tick.</p><p>One BOX is enough to hold the number of <b>this</b> tick. But it takes in a new number at every tick, so the old one is gone. To keep the number from <b>one tick ago</b> as well, you need a second BOX behind it. At the tick, it takes over the old number of the first one.</p>',
    ask: '<b>At every tick a new number N arrives. Show the sum of this number and the number before it.</b> Before the first one, there was 0.', f: 'OUT = N now + N one tick ago', why: 'After a tick, a BOX that hears N holds the new N. A second BOX behind it still holds the one before.',
    hints: ['Put two BOX blocks in a row behind N. Which numbers do they hold after a tick?', 'Connect N to the first BOX, and the first BOX to the second one. Put the outputs of both boxes into ADD, and connect ADD to the screen.'],
    learn: 'A BOX lets you use a number that is already gone. In the next level, the BOX and the ADD work in a circle, and then the circuit counts.' },
  oneof3: {
    story: '<p>There is also a <b>PICK</b> block for whole numbers. It passes on number A while S is 0, and number B while S is 1. The other number simply stops there.</p><p>This time there are three numbers, and two buttons to choose with.</p>',
    ask: '<b>Show C when T is pressed. When T is released, show B when S is pressed, and A when it is not.</b>', f: 'First choose A or B, then choose that or C', why: 'One PICK chooses between two things. With a second PICK behind it, you can choose between that answer and a third number.',
    hints: ['T is the boss: when it is pressed, S does not matter. So the PICK of T has to come last.', 'Give A, B and S to the first PICK. Its answer goes to pin A of the second PICK. C goes to pin B, and T goes to S of that second PICK.'],
    learn: 'Everything a computer decides comes down to this. All answers are calculated, and PICK blocks let only the right one through.' },
  reader: {
    story: '<p>You are about to build a machine that runs by itself. First you put together the two blocks that <b>read</b> the program.</p><p><b>PROGRAM</b> holds the orders. Give it the number of a line, and it gives you two things. O tells which order it is, and N is the number that belongs to it. <b>LINE</b> counts up by one at every tick, so it always knows which line is next.</p><p>There are four lines, and the numbers in them are 5, 2, 9 and 1.</p>',
    ask: '<b>Show the number N of every line, one after another.</b> The pins N and J of LINE are for jumping. You do not need them now.', f: 'LINE tells PROGRAM which line it is', why: 'PROGRAM does nothing by itself. It only gives an answer when somebody asks for a line, and that is what LINE does.',
    hints: ['The output of LINE is a number: 0, 1, 2, 3. Which block wants to know that?', 'Connect LINE to PROGRAM. Connect output N of PROGRAM to the screen.'],
    learn: 'Every processor starts every order like this. It is called fetching: a counter says which line it is, and the memory gives that line back.' },
  obey: {
    story: '<p>The <b>ORDER</b> block is the boss of the processor. It reads the order O, and then it tells the other blocks what to do. It has three outputs, and here you need two of them.</p><p>Output <b>−</b> is 1 when the ALU has to subtract. Output <b>W</b> is 1 when KEEP has to write down the new total.</p><p>The program is ADD 5, SUB 2, ADD 4 and SUB 1. There are no jumps yet, so Z and J of ORDER can stay empty.</p>',
    ask: '<b>Let ORDER lead the ALU and KEEP, and show the total after every order.</b>', f: 'O goes to ORDER, and N goes to the ALU', why: 'In your first machine, W was always 1. A real processor has orders that do not change the total, so somebody has to decide when to write.',
    hints: ['Build the same road as in your first machine: LINE, PROGRAM, ALU, KEEP. KEEP goes back to the ALU. Then add ORDER.', 'Connect LINE to PROGRAM, O to ORDER, and N to pin B of the ALU. Connect the ALU to KEEP. Connect KEEP to pin A of the ALU and to the screen. Then connect − of ORDER to the ALU, and W of ORDER to KEEP.'],
    learn: 'One block decides and the others obey. Now only the jumps are missing. In the next level, ZERO? and LINE join in, and then your processor is complete.' },
  sumregs: {
    story: '<p>You have a new block: <b>REGS</b>. It holds two numbers, R0 and R1. Input D says which of them takes in N at the tick.</p><p>Its strong point is that it can show <b>two numbers at the same time</b>. A chooses what you see on X, and B chooses what you see on Y. A 0 means R0, and a 1 means R1.</p>',
    ask: '<b>Write N into the register that D chooses, and always show R0 + R1.</b>', f: 'X = R0, Y = R1, and then add them', why: 'X must always show R0, so A has to be 0. Y must always show R1, so B has to be 1. A pin without a wire is always 0.',
    hints: ['N and D go straight into REGS. Then think about which number A and B need.', 'Leave A empty, because that is a 0. Connect the block 1 to B. Then connect X and Y to ADD, and ADD to the screen.'],
    learn: 'Both numbers are ready at the same moment, so they can be added in one tick. In the next level, a program decides what A, B and D are.' },
  same: {
    story: '<p>In the next level, a cache has to know whether it has seen a label before. Here you practise the hardest part of that.</p><p>At every tick, a number T arrives. You want to know whether it is the <b>same as the number before it</b>. A BOX can remember the old number. But at the tick, the BOX takes in the new number, and then the old one is gone. So you have to compare just before the tick, and hold on to the answer.</p>',
    ask: '<b>H must be 1 when T is the same number as one tick earlier.</b>', f: 'The same = the difference is zero', why: 'Two numbers are equal when you subtract them and nothing is left. A TICK block then holds that answer after the tick, when the BOX has already changed.',
    hints: ['Put T into a BOX, and subtract the old number from the new one with the ALU. The ALU subtracts when its pin − is 1.', 'Connect T to BOX and to pin B of the ALU. Connect BOX to pin A, and the block 1 to pin −. The ALU goes to ZERO?, ZERO? goes to TICK, and TICK goes to the screen.'],
    learn: 'You compared something old with something new, although they were never there at the same time. In the next level, the BOX becomes a memory with two places.' },
  heard: {
    story: '<p>In the next level, an order waits until it has heard <b>two</b> numbers. You start with one.</p><p>A modern core calls out the number of every order that is ready. You are waiting for number ME. It is called only once, and after that you still have to know that you have heard it.</p>',
    ask: '<b>The screen must show 1 from the moment that CALL has been the same as ME, and stay at 1.</b>', f: 'I hear it now, or I have heard it before', why: 'You have built both halves already: comparing two numbers, and a circuit that stays on.',
    hints: ['Two numbers are the same when their difference is zero. And a TICK block can remember a 1, if you lead it back through an OR.', 'Connect CALL and ME to the ALU, and the block 1 to its pin −. The ALU goes to ZERO?, and ZERO? goes to an OR. The OR goes to a TICK, and the TICK goes to the screen and back to the other input of the OR.'],
    learn: 'This is one ear of a waiting order. In the next level you give it two ears, and it may only leave when both have heard something.' },
  smallest: {
    story: '<p>You have a new block: <b>SMALLER</b>. It compares two whole numbers, and it gives a 1 when the upper number is smaller than the lower one. When they are equal, it gives a 0.</p><p>Its answer is only a 1 or a 0. To do something with the numbers themselves, you need a second block.</p>',
    ask: '<b>Show the smaller one of A and B.</b> When they are equal, it does not matter which one you show.', f: 'If A is smaller, take A. Otherwise, take B.', why: 'SMALLER answers a question, and PICK makes a choice. Together they can say: if this, then that.',
    hints: ['Let SMALLER decide, and let PICK pass the number on. Look carefully at which number PICK takes when S is 1.', 'Connect A to the upper pin of SMALLER, and B to the lower one. Its answer goes to S of PICK. PICK takes its pin B when S is 1, so connect number A to pin B, and number B to pin A.'],
    learn: 'A graphics chip does this all the time. It keeps the nearest shape, the darkest shadow or the closest wall, and each time that is the smaller of two numbers.' },
  corner: {
    story: '<p>Before you draw a triangle, you find out whether a pixel is on the right side of <b>two</b> lines.</p><p>X is how far the pixel is to the right, and Y is how far it is down. There is a line on the left at L, and a line at the top at T. A pixel that lies on a line also counts as inside.</p>',
    ask: '<b>Show 1 when X is L or more, and Y is T or more.</b>', f: '“L or more” means: not smaller than L', why: 'You only have a block for “smaller”. A pixel is outside when X is smaller than L, or when Y is smaller than T. In all other cases it is inside.',
    hints: ['Use one SMALLER for X and L, and one for Y and T. Each of them gives a 1 when the pixel is outside.', 'Put both answers into an OR. It gives a 1 when the pixel is outside somewhere. Turn that around with a NOT, and connect it to the screen.'],
    learn: 'Two lines cut out a corner of the screen. A triangle has one more side, and that one is slanted. That is the next level.' },
  double: {
    story: '<p>How do you multiply when you can only add? 2 times a number is the number plus itself. 3 times a number is that, plus the number once more.</p><p>There is one small thing that you may not have tried yet. The same number can go to <b>both inputs</b> of one block.</p>',
    ask: '<b>Show 2 times N on screen X, and 3 times N on screen Y.</b>', f: '2 × N = N + N, and 3 × N = N + N + N', why: 'The answer for X is already most of the work for Y. A wire can go to as many places as you like.',
    hints: ['Put N on both inputs of an ADD block. What comes out?', 'The first ADD gets N twice, and it goes to screen X. The second ADD gets that answer and N, and it goes to screen Y.'],
    learn: 'Multiplying is adding again and again. In the next level, a second number decides which of these answers you need.' },
  lap: {
    story: '<p>A screen has rows of pixels. When the graphics chip gets to the end of a row, it starts again at the beginning of the next one. So it needs a counter that goes <b>round and round</b>.</p><p>You have already made a counter from a BOX, an ADD and the block 1. Now it has to go back to 0 in time. LEN tells how many numbers there are in one round.</p>',
    ask: '<b>Count 1, 2, 0, 1, 2, 0 when LEN is 3.</b> The number LEN itself must never appear.', f: 'Next number = one more, if that is smaller than LEN. Otherwise it is 0.', why: 'You look at the next number before it goes into the BOX. If it is too large, you send a 0 instead.',
    hints: ['Make the counter first. Then put a PICK between ADD and BOX. A pin without a wire is 0.', 'ADD gets the BOX and the block 1. ADD and LEN go into SMALLER, with ADD on the upper pin. PICK gets nothing on A, ADD on B, and SMALLER on S. PICK goes to the BOX, and the BOX goes to the screen.'],
    learn: 'A computer is full of counters like this one. It uses them for pixels, for the seconds on a clock, and for taking turns.' },
  since: {
    story: '<p>The buckets of the RAM leak, so the memory has to know <b>how long ago</b> a row was filled. For that it needs a counter that you can start again.</p><p>R is 1 at the tick when the row is filled. After that tick, zero ticks have passed.</p>',
    ask: '<b>Show how many ticks have passed since R was pressed.</b> While R is pressed, the counter is 0.', f: 'R pressed: 0. R released: one more.', why: 'A counter takes its own number, adds 1 and keeps the answer. PICK can throw that answer away and send a 0.',
    hints: ['Make a counter from the block 1, ADD and BOX. Then find a place where you can put a 0 into the loop.', 'ADD gets the BOX and the block 1. PICK gets ADD on A, nothing on B, and R on S. PICK goes to the BOX, and the BOX goes to the screen.'],
    learn: 'This is a timer. In the next level, it warns before the time is up.' },
  flipback: {
    story: '<p>Sometimes a bit in the memory falls over: a 1 becomes a 0, or a 0 becomes a 1. Because there are only two possibilities, you can repair it when you know <b>which</b> bit is wrong. You simply turn it over again.</p><p>There are two checks here, P and Q. Bit A is part of both. When both checks complain, A must be the wrong one.</p>',
    ask: '<b>Turn A over when P and Q are both 1.</b> In all other cases, the lamp shows A as it is.', f: 'Wrong = P and Q. Answer = A, turned over when it is wrong.', why: 'XOR is a NOT that you can switch on and off. While its second input is 0, it passes A on. While it is 1, it gives the opposite of A.',
    hints: ['First find out whether A is wrong. Then you need a block that turns A over only in that case.', 'Put P and Q into an AND. Put A and the answer of the AND into an XOR, and connect it to the lamp.'],
    learn: 'You repaired a bit without anybody telling you what it was. In the next level there are three bits, and you have to work out P and Q yourself.' },
  missing: {
    story: '<p>Two chips each keep one bit: A and B. A third chip keeps an extra bit P. It is 1 when A and B are <b>different</b>.</p><p>One day, chip A breaks. Its bit is gone, and you only see a 0 there. X tells you that A is broken. But B and P together still know what it was. If P says that they were the same, A was equal to B. If not, A was the opposite of B.</p>',
    ask: '<b>Show the bit of chip A.</b> When X is 1, chip A is broken, and you have to work it out from B and P.', f: 'A lost bit = the other one XOR P', why: 'P remembers whether the two were different. So P tells you whether you have to turn B over.',
    hints: ['Make the repaired bit first, with one block that gets B and P. Then choose between A and the repaired bit.', 'Put B and P into an XOR. PICK gets A on A, the XOR on B, and X on S. It goes to the lamp.'],
    learn: 'With one extra chip, you can lose any chip without losing a bit. In the next level, chip B can break too.' },
  tally: {
    story: '<p>In the next level, an SSD counts how often each of its parts has been written. Only the part that is used may count up, and the other one has to wait.</p><p>So you need a counter that counts <b>only when you say so</b>. There is no block for the number 1 this time. Look closely at what G is.</p>',
    ask: '<b>The number must go up by 1 when G is pressed, and stay the same when it is not.</b>', f: 'New number = old number + G', why: 'A 1 or a 0 on a wire is also a number. Adding 0 changes nothing.',
    hints: ['Your first counter added the block 1. What happens if you add something else?', 'ADD gets the BOX and button G. ADD goes to the BOX, and the BOX goes to the screen.'],
    learn: 'It saves a PICK and a block 1. Engineers like to use a yes or a no as a number, because it often makes the circuit much smaller.' },
  notebook: {
    story: '<p>You have a new block: <b>PAGES</b>. It works like the flash memory in an SSD. It has four pages, and A chooses one of them. When W is 1, it writes N on that page, but <b>only if the page is still empty</b>. A full page never changes.</p><p>So every new number has to go to the next empty page. You need a counter that knows which page that is.</p>',
    ask: '<b>When W is pressed, write N on the next empty page: first 0, then 1, then 2. When W is released, show page A.</b>', f: 'Writing: the page of the counter. Reading: page A.', why: 'The counter may only go up when something was written. You have just made a counter like that.',
    hints: ['Make a counter that goes up when W is 1. Then use a PICK to choose which page number goes to PAGES.', 'ADD gets the BOX and W, and it goes to the BOX. PICK gets A on A, the BOX on B, and W on S. PAGES gets N, the PICK on its pin A, and W. PAGES goes to the screen.'],
    learn: 'An SSD really writes like this, always on the next empty page. But then your files are never where you left them. In the next level you make the list that remembers it.' },
  polite: {
    story: '<p>Two parts want to use the same wires. If they both speak at the same time, nobody can understand them. So somebody has to decide.</p><p>In this level the rule is simple, but not very fair: <b>A always goes first</b>.</p>',
    ask: '<b>X shines when A may speak, and Y shines when B may speak.</b> When both ask, only A gets its turn.', f: 'Y = B and not A', why: 'A never has to wait, so X is always the same as A. B may only go when A does not ask.',
    hints: ['For lamp X you do not need any block at all.', 'Connect A directly to lamp X. Put A into a NOT. Put that answer and B into an AND, and connect the AND to lamp Y.'],
    learn: 'This is called a fixed priority. It is quick, but if A keeps asking, B never gets a turn. In the next level you make it fair.' },
  edge: {
    story: '<p>When you hold a key down, it is 1 for millions of ticks. But the computer should notice only <b>once</b> that you pressed it.</p><p>The moment when a signal changes from 0 to 1 is called an <b>edge</b>. You find it by comparing what the signal is now with what it was one tick ago.</p><p>That is why you need <b>two</b> TICK blocks here. One TICK block holds only one bit, and it gets a new one at every tick. The second one keeps the bit that the first one had before.</p>',
    ask: '<b>The lamp must shine only at the first tick that A is pressed.</b> After that it goes out, until A has been released and pressed again.', f: 'Edge = 1 now, and 0 one tick ago', why: 'Two TICK blocks in a row know both: the first one holds A of this tick, and the second one holds A of the tick before.',
    hints: ['Put two TICK blocks in a row behind A. For which values of the two should the lamp shine?', 'Connect A to the first TICK, and the first TICK to the second one. Put a NOT behind the second one. Then an AND gets the first TICK and the NOT, and it goes to the lamp.'],
    learn: 'This is an edge detector. There is one behind the power button, the mouse button and every key of your computer.' },
  whichkey: {
    story: '<p>A keyboard has about a hundred keys, but there are not a hundred wires to the computer. Every key gets a <b>number</b>, and only that number is sent, in bits.</p><p>Here there are three keys, and two lamps for the number. Lamp 2 is worth two, and lamp 1 is worth one. You press at most one key at a time.</p>',
    ask: '<b>Show the number of the key that is pressed.</b> Key 3 needs both lamps, because 3 = 2 + 1.', f: 'Lamp 2: key 2 or key 3. Lamp 1: key 1 or key 3.', why: 'Go from lamp to lamp, not from key to key. For every lamp, ask: which keys need it?',
    hints: ['Which keys have a 2 in their number? Those keys all have to switch on lamp 2.', 'Put K2 and K3 into an OR for lamp 2. Put K1 and K3 into another OR for lamp 1.'],
    learn: 'This is called an encoder: it turns “which one” into a number. In the next level there are more keys, and you may press two of them at the same time.' },
  twoapps: {
    story: '<p>One processor can run two apps at the same time. At least, that is what it looks like. In reality the apps <b>take turns</b>, so quickly that you do not notice it.</p><p>Here, app A wants to show number A, and app B wants to show number B. At every tick it is the turn of the other one.</p>',
    ask: '<b>Show A at the first tick, B at the second, A at the third, and so on.</b>', f: 'Whose turn = the opposite of last time', why: 'One TICK block with a NOT in a loop changes at every tick. That is enough to know whose turn it is.',
    hints: ['Make a lamp that goes on and off, as in “Tick, tock”. Then use that signal to choose with a PICK.', 'Connect TICK to a NOT, and the NOT back to TICK. PICK gets A on A, B on B, and the output of the NOT on S. PICK goes to the screen.'],
    learn: 'This is called time sharing. In the next level the apps also remember their own numbers, so that each of them can go on where it stopped.' },
};
