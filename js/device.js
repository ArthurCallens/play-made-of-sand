// The programs that talk to an SSD: their texts, and what processor and SSD do at every tick. Pure functions, no graphics.
// Four places of the memory are special. GO and BITS are wires to the SSD, and BUSY comes back from it.
const num = x => ((x % 16) + 16) % 16;
export const LINES = 12, EXIT = 12;
const BOX = '<p>The SSD has a few <b>mailboxes</b>. For the processor, they look like places in the memory.</p>';

export const STARTER = { id: 'starter', kind: 'drive', name: 'The very first program', best: 0, rom: true, exit: 'RAM', places: ['GO', 'BUSY', 'NOTE', 'FREE'], pieces: [1], tries: [2, 6], words: {
  story: `<p>You press the power button. The RAM is empty, so there is no operating system yet. The processor can only follow the <b>start-up program</b>. It is in a small chip on the motherboard, the ROM, and it never forgets it. Today you write that program.</p>${BOX}<p><b>GO</b>: store the number of a piece here, and the SSD copies that piece to the RAM.<br><b>BUSY</b>: this is 1 while the SSD is copying, and 0 when it is ready.</p><p>Sometimes the SSD is quick, and sometimes it is slow. So your program has to look at BUSY.</p>`,
  ask: '<b>Copy piece 1 of the operating system from the SSD to the RAM. Wait until it is there, and then jump to the RAM.</b>', f: '', why: '',
  hints: ['You need the number 1 in the total, and then you store it in GO. After that, load BUSY again and again, until it is 0.', 'Line 0: ADD 1. Line 1: STORE GO. Line 2: LOAD BUSY. Line 3: IF≠0 go to line 2. Line 4: JUMP to the RAM.'],
  learn: 'This is how every computer starts. The program in the ROM is small. It only knows how to find the first piece of the operating system, and then it jumps to it. From that moment on, the processor follows the code of the operating system.' } };

export const FETCHALL = { id: 'fetchall', kind: 'drive', name: 'Fetch the whole system', best: 0, rom: true, exit: 'RAM', places: ['GO', 'BUSY', 'NOTE', 'FREE'], pieces: [1, 2, 3], tries: [2, 12], words: {
  story: `<p>An operating system is much larger than one piece. Yours has three pieces. In a real computer there are many thousands of them.</p><p>You could write the same lines three times, but there is not enough room for that. So you need a <b>loop</b> that goes round three times.</p><p>But the total is not free to count with, because you also need it to look at BUSY. So write down in <b>NOTE</b> which piece you are at. NOTE and FREE are ordinary places in the memory, and they start at 0.</p>`,
  ask: '<b>Copy the pieces 1, 2 and 3 to the RAM, one after another. Then jump to the RAM.</b> The SSD does not listen while it is busy.', f: '', why: '',
  hints: ['In each round: load NOTE, add 1, and store it in NOTE and also in GO. Then wait. How do you find out if that was the last piece?', 'Line 0: LOAD NOTE. Line 1: ADD 1. Line 2: STORE NOTE. Line 3: STORE GO. Line 4: LOAD BUSY. Line 5: IF≠0 go to line 4. Line 6: LOAD NOTE. Line 7: SUB 3. Line 8: IF≠0 go to line 0. Line 9: JUMP to the RAM.'],
  learn: 'When your computer shows a turning circle after you switch it on, it is doing exactly this. In a real computer, your start-up program fetches the first piece. That piece already belongs to the operating system, and it fetches all the others.' } };

export const DRIVER = { id: 'driver', kind: 'drive', name: 'Write a driver', best: 0, rom: false, exit: 'app', places: ['GO', 'BUSY', 'BITS', 'APP'], write: 6, tries: [[3, 0, 5], [9, 9, 3]], words: {
  story: `<p>An app wants to save something, but it may not touch the SSD. So it asks the operating system. One piece of the operating system knows how to talk to the SSD, and that piece is called a <b>driver</b>.</p><p><b>APP</b>: here the app has put the number that it wants to save.<br><b>BITS</b>: here the SSD looks for the number that it must write.<br><b>GO</b>: store a place here, and the SSD starts to write at once.<br><b>BUSY</b>: 1 while the SSD is working.</p><p>The operating system has already looked in its list: <b>place 6</b> on the SSD is free. But the SSD may still be busy with something else.</p>`,
  ask: '<b>Write the number from APP in place 6 of the SSD. Wait until it is done, and then jump back to the app.</b>', f: '', why: '',
  hints: ['First wait until the SSD is free. Then bring the bits, and only after that store 6 in GO. But the total is not 0 at that moment. Which place can you load to make it 0?', 'Line 0: LOAD BUSY. Line 1: IF≠0 go to line 0. Line 2: LOAD APP. Line 3: STORE BITS. Line 4: LOAD BUSY, which is 0 now. Line 5: ADD 6. Line 6: STORE GO. Line 7: LOAD BUSY. Line 8: IF≠0 go to line 7. Line 9: JUMP to the app.'],
  learn: 'Drivers are files on the SSD, just like the rest of the operating system. Every part of a computer has its own driver: the graphics card, the camera, the printer. A real driver does not wait in a loop. It lets another app work, until the SSD rings the bell.' } };

export const EIGHT = { id: 'eight', kind: 'drive', name: 'Eight lines are enough', best: 0, lines: 8, rom: true, exit: 'RAM', places: ['GO', 'BUSY', 'NOTE', 'FREE'], pieces: [1, 2, 3], tries: [2, 12], words: {
  story: `<p>The chip with the start-up program is very small, and every line in it costs money. Your program that fetches the three pieces of the operating system had about ten lines.</p><p>It can be done with <b>eight</b>. The pieces may arrive in any order, as long as all of them are there in the end.</p>`,
  ask: '<b>Copy the pieces 1, 2 and 3 to the RAM, and then jump to the RAM. You have only eight lines.</b>', f: '', why: '',
  hints: ['Count down instead of up, because then you can stop when the total is 0. And do you really need NOTE? Another place still knows which piece you asked for.', 'Line 0: ADD 3. Line 1: STORE GO. Line 2: LOAD BUSY. Line 3: IF≠0 go to line 2. Line 4: LOAD GO. Line 5: SUB 1. Line 6: IF≠0 go to line 1. Line 7: JUMP to the RAM.'],
  learn: 'Loops that count down to zero are a classic trick. The people who wrote the first start-up programs had room for only a few hundred orders, so they knew all of these tricks by heart.' } };
export const words = (task, [o, n]) => (o === 0 ? `ADD ${n}` : o === 1 ? `SUB ${n}` : o < 4 ? `${o === 2 ? 'JUMP' : 'IF≠0'} → ${n === EXIT ? task.exit : n}` : `${o === 4 ? 'LOAD' : 'STORE'} ${task.places[n]}`);

// Follows a program for one try. Every tick gives the line, the total, the four places, and what is on the wires of the map.
export function drive(task, P, k = 0, limit = 160) {
  const writing = task.write !== undefined, t = task.tries[k], [app, early, slow] = writing ? t : [0, 0, t], mem = [0, early ? 1 : 0, 0, app], ticks = [], ram = []; let line = 0, a = 0, left = early, job = null, wrote = null, fail = '';
  while (ticks.length < limit) {
    if (line === EXIT) break;
    const [o, n] = P[line] || [0, 0], at = line, links = [[task.rom ? 'first' : 'order', words(task, [o, n])]]; let done = null; line = o === 2 || (o === 3 && a) ? n : line + 1;
    if (o === 5) {
      if (n === 0) {
        if (left) fail = 'The SSD was still busy, so it did not hear you.</b> Look at BUSY before you store something in GO.';
        else if (!writing && !task.pieces.includes(a)) fail = `You asked for piece ${a}, but there is no such piece.</b> The operating system has ${task.pieces.length === 1 ? 'only piece 1' : 'the pieces 1, 2 and 3'}.`;
        else { mem[0] = a; job = writing ? { place: a, bits: mem[2] } : { piece: a }; left = slow + 1; links.push(['ask', 'GO'], ['want', `${writing ? 'place' : 'piece'} ${a}`]); }
      } else if (n !== 1) { mem[n] = a; links.push(writing && n === 2 ? ['ask', a] : ['store', a]); }
    } else if (o === 4) { a = mem[n]; if (n === 1) links.push(['tell', a ? 'busy' : 'ready']); }
    else if (o < 2) a = num(o ? a - n : a + n);
    if (left && !--left && job) { done = job; if (writing) { wrote = job; links.push(['put', job.bits]); } else { if (!ram.includes(job.piece)) ram.push(job.piece); links.push(['file'], ['copy', `piece ${job.piece}`]); } job = null; }
    mem[1] = left ? 1 : 0; ticks.push({ at, o, n, a, mem: [...mem], links, done, ram: [...ram] }); if (fail) break;
  }
  if (!fail && line !== EXIT) fail = `The program never came to an end.</b> When everything is done, jump to the ${task.exit}.`;
  if (!fail && writing) {
    if (!wrote) fail = job ? 'You went back to the app, but the SSD was still writing.</b> Wait until BUSY is 0.' : 'You went back to the app, but nothing has been written.</b> The SSD only starts when you store a place in GO.';
    else if (job) fail = 'You went back to the app, but the SSD was still writing.</b> Wait until BUSY is 0.';
    else if (wrote.place !== task.write) fail = `The SSD wrote in place ${wrote.place}, but place ${task.write} was free.</b> Somebody else’s file is damaged now.`;
    else if (wrote.bits !== app) fail = `The SSD wrote ${wrote.bits}, but the app wanted to save ${app}.</b> The right number has to be in BITS before you store something in GO.`;
  } else if (!fail) { const miss = task.pieces.find(p => !ram.includes(p)); if (miss) fail = `You jumped to the RAM, but piece ${miss} was not there${job?.piece === miss ? ' yet' : ''}.</b> ${job?.piece === miss ? 'Wait until BUSY is 0.' : 'The processor would find nothing but zeros.'}`; }
  return { ticks, fail };
}
