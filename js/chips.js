// A memory module and an SSD at work: their parts, the wires between them, and the stories that run through them. Pure data.
// The same form as machine.js. now: the two things that are shown under the map.
export const story = (LINKS, id, name, about, steps) => ({ id, name, about, steps: steps.map(([links, who, ram, text, made]) => ({ links, who, ram, text, made, parts: [...new Set(links.flatMap(([k]) => [LINKS[k].from, LINKS[k].to]))] })) });

const RP = { cpu: [0, 0, 2.8, 2.2], ctrl: [3.6, 0, 2.8, 2.2], fresh: [7.2, 0, 2.8, 2.2], row: [0, 3.9, 2.8, 2.2], cells: [3.6, 3.9, 2.8, 2.2], fix: [7.2, 3.9, 2.8, 2.2], drive: [0, 7.8, 2.8, 2.2], sense: [3.6, 7.8, 2.8, 2.2], col: [7.2, 7.8, 2.8, 2.2] };
const RL = {
  ask: { from: 'cpu', to: 'ctrl', at: [[2.8, 0.6], [3.6, 0.6]] }, data: { from: 'ctrl', to: 'cpu', at: [[3.6, 1.2], [2.8, 1.2]] }, due: { from: 'fresh', to: 'ctrl', at: [[7.2, 1.1], [6.4, 1.1]] },
  rownr: { from: 'ctrl', to: 'row', at: [[4.2, 2.2], [4.2, 3], [1.4, 3], [1.4, 3.9]] }, open: { from: 'row', to: 'cells', at: [[2.8, 5], [3.6, 5]] },
  fall: { from: 'cells', to: 'sense', at: [[4.4, 6.1], [4.4, 7.8]] }, refill: { from: 'sense', to: 'cells', at: [[5.6, 7.8], [5.6, 6.1]] },
  bits: { from: 'sense', to: 'col', at: [[6.4, 8.9], [7.2, 8.9]] }, colnr: { from: 'ctrl', to: 'col', at: [[5.2, 2.2], [5.2, 2.7], [6.8, 2.7], [6.8, 7.2], [7.8, 7.2], [7.8, 7.8]] },
  picked: { from: 'col', to: 'fix', at: [[8.8, 7.8], [8.8, 6.1]] }, good: { from: 'fix', to: 'ctrl', at: [[8.4, 3.9], [8.4, 3.3], [5.8, 3.3], [5.8, 2.2]] },
  save: { from: 'ctrl', to: 'drive', at: [[3.6, 1.9], [3.2, 1.9], [3.2, 7.2], [1.4, 7.2], [1.4, 7.8]] }, push: { from: 'drive', to: 'sense', at: [[2.8, 8.9], [3.6, 8.9]] },
};
const R = (...a) => story(RL, ...a);
export const RAMCHIP = { now: ['Open row', 'Time so far'], PLACE: RP, LINKS: RL,
  parts: [
    { id: 'cpu', name: 'Processor', color: '#d9772b', level: 'tour', what: 'It asks for a number when the number is not in one of its caches. After that it has to wait, and it could do hundreds of orders in that time.' },
    { id: 'ctrl', name: 'Memory controller', color: '#8a63d8', level: 'first', what: 'It cuts the address into a row and a column, and it puts all the questions in the best order. Today, it is a part of the processor chip.' },
    { id: 'fresh', name: 'Refresh clock', color: '#66788a', level: 'due', what: 'It warns in time that the next rows have to be filled again, before the buckets are empty.' },
    { id: 'row', name: 'Row decoder', color: '#3f7fa6', level: 'row', what: 'It gets the number of a row, and it opens the doors of all the buckets in that row, and in no other row.' },
    { id: 'cells', name: 'Buckets', color: '#1f7f78', level: 'cross', what: 'Every bit is one tiny bucket with one transistor as its door. A chip has billions of them, in rows and columns.' },
    { id: 'fix', name: 'Error repair', color: '#2f8f5b', level: 'mend', what: 'It checks the bits with a few extra check bits, and it repairs a bit that has fallen over.' },
    { id: 'drive', name: 'Write driver', color: '#c26a10', level: 'letgo', what: 'It pushes a strong 1 or 0 onto the bit lines when you write. When you read, it lets go.' },
    { id: 'sense', name: 'Sense amplifiers', color: '#d0567e', level: 'sense', what: 'There is one for every column. It feels the tiny change on the bit line, makes a full 1 or 0 of it, and holds on to it.' },
    { id: 'col', name: 'Column picker', color: '#94602f', level: 'col', what: 'It chooses a few bits from the thousands that are waiting in the sense amplifiers.' },
  ],
  STORIES: [
    R('read', 'Read', 'The processor needs a number', [
      [[['ask', 'place 9']], 'None', '0 ns', '<b>The processor asks for the number in place 9.</b> It is not in any cache, so the RAM has to answer. An “ns” is one billionth of a second.', 'match'],
      [[['rownr', 'row 2']], 'None', '1 ns', '<b>The controller cuts the address into two halves.</b> 9 is 1001. The first half, 10, is row 2. The second half, 01, is column 1. The row goes first.', 'row'],
      [[['open', 'row 2']], 'Row 2', '2 ns', '<b>The row decoder opens all doors of row 2.</b> All the other rows stay closed.', 'cross'],
      [[['fall', 'a tiny bit']], 'Row 2', '8 ns', '<b>The buckets of row 2 empty themselves onto the bit lines.</b> The change on the line is very small, less than a tenth of a volt.', 'sense'],
      [[['refill', '1 0 1 1']], 'Row 2', '15 ns', '<b>The sense amplifiers make full ones and zeros of it.</b> At once they fill the buckets again, because reading has emptied them.', 'sense'],
      [[['colnr', 'column 1'], ['bits', 'all bits']], 'Row 2', '25 ns', '<b>Now the controller sends the second half: column 1.</b> The bits of the whole row are ready, and the column picker takes the ones that were asked for.', 'col'],
      [[['picked', '1101'], ['good', '13']], 'Row 2', '29 ns', '<b>The check bits are correct, so nothing has fallen over.</b> The number is 13.', 'check'],
      [[['data', '13']], 'Row 2', '32 ns', '<b>The number 13 arrives at the processor.</b> With all the waiting on the way, it is more like 80 ns in a real computer. In that time, a core could do hundreds of orders.', 'twice'],
    ]),
    R('again', 'Same row', 'Why the neighbors are so fast', [
      [[['ask', 'place 10']], 'Row 2', '0 ns', '<b>The program goes on, and it needs place 10.</b> 10 is 1010, so this is row 2 again, but column 2.', 'first'],
      [[['colnr', 'column 2'], ['bits', 'all bits']], 'Row 2', '1 ns', '<b>Row 2 is still open.</b> Its bits are waiting in the sense amplifiers, so only the column is needed. That saves half of the time.', 'col'],
      [[['picked', '0110'], ['good', '6'], ['data', '6']], 'Row 2', '17 ns', '<b>The number 6 arrives in about half the time.</b> And the numbers after it follow at once, because one question brings a whole series.', 'burst'],
    ]),
    R('write', 'Write', 'A number goes into the memory', [
      [[['ask', '7 to place 9']], 'Row 2', '0 ns', '<b>The processor wants to keep the number 7 in place 9.</b> That is row 2 and column 1.', 'mail'],
      [[['save', '0111'], ['colnr', 'column 1']], 'Row 2', '1 ns', '<b>The write driver gets the bits.</b> Until now it did not touch the lines, but now it is allowed to push.', 'letgo'],
      [[['push', '0111']], 'Row 2', '15 ns', '<b>The write driver is stronger than the sense amplifiers.</b> Only in column 1, they turn over and hold the new bits.', 'letgo'],
      [[['refill', '0111']], 'Row 2', '20 ns', '<b>The doors of row 2 are open, so the buckets fill up with the new bits.</b> The bits next to them do not change.', 'cross'],
    ]),
    R('fresh', 'Refresh', 'What the memory does when nobody asks', [
      [[['due', 'time!']], 'None', '0 ns', '<b>The refresh clock warns: it is time.</b> Buckets leak, and within 32 thousandths of a second every row has to get its turn. Everybody else has to wait for a moment.', 'due'],
      [[['rownr', 'row 3'], ['open', 'row 3']], 'Row 3', '2 ns', '<b>A counter knows which row is next.</b> Now it is row 3, and its doors go open.', 'fresh'],
      [[['fall', 'almost empty']], 'Row 3', '8 ns', '<b>The buckets are no longer full, but you can still see the difference between a 1 and a 0.</b> A bit later, it would have been too late.', 'sense'],
      [[['refill', 'full again']], 'Row 3', '20 ns', '<b>The sense amplifiers fill them to the top again.</b> Nothing goes to the processor. Without this, your computer would forget everything in less than a second.', 'fresh'],
    ]),
  ] };

const SP = { pc: [0, 0, 2.8, 2.2], ctrl: [3.6, 0, 2.8, 2.2], list: [7.2, 0, 2.8, 2.2], queue: [0, 3.9, 2.8, 2.2], buf: [3.6, 3.9, 2.8, 2.2], fix: [7.2, 3.9, 2.8, 2.2], chip0: [0, 7.8, 2.8, 2.2], chip1: [3.6, 7.8, 2.8, 2.2], empty: [7.2, 7.8, 2.8, 2.2] };
const SL = {
  ask: { from: 'pc', to: 'queue', at: [[1.4, 2.2], [1.4, 3.9]] }, next: { from: 'queue', to: 'ctrl', at: [[2.8, 4.4], [3.2, 4.4], [3.2, 1.8], [3.6, 1.8]] },
  in: { from: 'pc', to: 'ctrl', at: [[2.8, 0.5], [3.6, 0.5]] }, out: { from: 'ctrl', to: 'pc', at: [[3.6, 1.1], [2.8, 1.1]] },
  where: { from: 'ctrl', to: 'list', at: [[6.4, 0.6], [7.2, 0.6]] }, page: { from: 'list', to: 'ctrl', at: [[7.2, 1.5], [6.4, 1.5]] }, free: { from: 'empty', to: 'list', at: [[10, 9], [10.2, 9], [10.2, 1], [10, 1]] },
  put: { from: 'ctrl', to: 'buf', at: [[4.4, 2.2], [4.4, 3.9]] }, w0: { from: 'buf', to: 'chip0', at: [[3.6, 5.6], [3.2, 5.6], [3.2, 7.2], [0.8, 7.2], [0.8, 7.8]] }, w1: { from: 'buf', to: 'chip1', at: [[4.4, 6.1], [4.4, 7.8]] },
  r0: { from: 'chip0', to: 'fix', at: [[2, 7.8], [2, 6.7], [8, 6.7], [8, 6.1]] }, r1: { from: 'chip1', to: 'fix', at: [[5.6, 7.8], [5.6, 7.2], [9, 7.2], [9, 6.1]] },
  good: { from: 'fix', to: 'ctrl', at: [[8.6, 3.9], [8.6, 3], [5.6, 3], [5.6, 2.2]] }, move: { from: 'fix', to: 'buf', at: [[7.2, 5], [6.4, 5]] },
};
const D = (...a) => story(SL, ...a);
export const SSDCHIP = { now: ['Your photo is in', 'Time so far'], PLACE: SP, LINKS: SL,
  parts: [
    { id: 'pc', name: 'Your computer', color: '#66788a', course: 'soft', what: 'The operating system asks for pages by their number. It has no idea in which chip they really are.' },
    { id: 'ctrl', name: 'Controller', color: '#d9772b', what: 'An SSD has its own small processor, with its own program. It decides where everything goes, and it keeps the list up to date.' },
    { id: 'list', name: 'Page list', color: '#8a63d8', level: 'remap', what: 'It tells for every page of your computer in which page of the flash chips it really is.' },
    { id: 'queue', name: 'Waiting line', color: '#3f7fa6', level: 'queue', what: 'Your computer can ask much faster than flash can answer. So the questions wait here for their turn.' },
    { id: 'buf', name: 'Fast buffer', color: '#1f7f78', level: 'safe', what: 'This is a small, fast memory. New data waits here until the flash chips have time.' },
    { id: 'fix', name: 'Error repair', color: '#2f8f5b', level: 'raid', what: 'Flash makes many small mistakes, and more of them when it gets old. This part finds and repairs them.' },
    { id: 'chip0', name: 'Flash chip 0', color: '#5a4a9c', level: 'cells', what: 'Its cells hold electrons that cannot leak away quickly, also without power. You can write a page, but you can only erase a whole block.' },
    { id: 'chip1', name: 'Flash chip 1', color: '#5a4a9c', level: 'string', what: 'Two chips can work at the same time, and that is twice as fast. A real SSD often has 4 to 8 channels with chips.' },
    { id: 'empty', name: 'Empty blocks', color: '#94602f', level: 'clean', what: 'This is a list of blocks that have been erased and can be written. The SSD makes sure that there are always some.' },
  ],
  STORIES: [
    D('save', 'Save a photo', 'From your camera to the flash chips', [
      [[['ask', 'write 5']], 'The RAM', '0 µs', '<b>Your computer wants to write a photo in page 5.</b> The question joins the waiting line. A “µs” is one millionth of a second.', 'queue'],
      [[['next', 'write 5'], ['in', '1011…']], 'The RAM', '2 µs', '<b>The controller takes the question from the line, and the data comes in.</b>', 'queue'],
      [[['put', '1011…']], 'The buffer', '10 µs', '<b>The photo goes to the fast buffer first.</b> Many SSDs already tell your computer now that it is done. That is why saving feels so fast.', 'safe'],
      [[['free', 'block 8']], 'The buffer', '11 µs', '<b>Which block is empty?</b> The controller takes the one that has been used the least, so that all blocks wear out equally.', 'wear'],
      [[['w0', 'half'], ['w1', 'half']], 'Both chips', '600 µs', '<b>Each chip writes one half of the photo, at the same time.</b> It goes with many small pushes of electrons, so it takes long.', 'pulse'],
      [[['where', '5 → 8']], 'Both chips', '601 µs', '<b>The list now says that page 5 is in block 8.</b> From this moment on, the photo is safe.', 'remap'],
    ]),
    D('code', 'Save code', 'How one order gets into the cells', [
      [[['ask', 'write 6'], ['next', 'write 6']], 'Both chips', '0 µs', '<b>You wrote a program with the line ADD 3, and it has been translated into the bits 000011.</b> Now your computer wants to write it in page 6.', 'spell'],
      [[['in', '000011'], ['put', '000011']], 'Both chips', '10 µs', '<b>The bits come in as high and low voltages, and they wait in the fast buffer.</b> For the SSD, there is no difference between a photo and a program. Both are just bits.', 'loader'],
      [[['free', 'block 9']], 'Both chips', '11 µs', '<b>The controller chooses an empty block.</b> Empty means that there are no extra electrons in any of the cells. An empty cell counts as a 1.', 'wear'],
      [[['w0', '000'], ['w1', '011']], 'Both chips', '600 µs', '<b>Every bit that must be 0 gets electrons.</b> A high voltage pulls them through a very thin layer of glass, with one small push after another. The cells that must be 1 are left alone.', 'pulse'],
      [[['where', '6 → 9']], 'Both chips', '601 µs', '<b>The list now says that page 6 is in block 9.</b> If you switch off the power now, the electrons stay behind the glass for years. So your program is still there tomorrow.', 'remap'],
      [[['r0', '000'], ['r1', '011'], ['out', '000011']], 'Both chips', '1 day later', '<b>You open your program, and the chips feel which cells have electrons.</b> They turn that back into voltages: 000011. In the RAM it is an order again: ADD 3.', 'string'],
    ]),
    D('open', 'Open it', 'The photo comes back', [
      [[['ask', 'read 5'], ['next', 'read 5']], 'Both chips', '1 µs', '<b>You open the photo, so your computer asks for page 5.</b>', 'queue'],
      [[['where', 'page 5?'], ['page', 'block 8']], 'Both chips', '2 µs', '<b>The controller looks in the list where page 5 really is.</b> It is in block 8.', 'remap'],
      [[['r0', '10?1'], ['r1', '0110']], 'Both chips', '60 µs', '<b>Both chips read their half.</b> They compare the charge in every cell with a few limits. One bit is not clear.', 'cells'],
      [[['good', '1011 0110']], 'Both chips', '65 µs', '<b>The error repair finds the wrong bit and turns it over.</b> This happens all the time, and you never notice it.', 'vote'],
      [[['out', '1011…']], 'Both chips', '70 µs', '<b>The photo is on its way to your screen.</b> That took 70 millionths of a second. RAM is about a thousand times faster, but it forgets everything without power.', 'gray'],
    ]),
    D('edit', 'Change it', 'Why nothing is ever overwritten', [
      [[['ask', 'write 5'], ['in', '1000…']], 'Block 8', '0 µs', '<b>You made the photo brighter, and you save it again in page 5.</b> But flash cannot write over old data. It can only write in empty pages.', 'remap'],
      [[['put', '1000…'], ['free', 'block 3']], 'Block 8, and a new copy', '12 µs', '<b>So the new version gets another empty block: block 3.</b> The old version just stays where it is.', 'safe'],
      [[['w0', 'half'], ['w1', 'half']], 'Block 8 and block 3', '600 µs', '<b>Now both versions exist.</b> If the power goes off at this moment, you still have the old photo.', 'safe'],
      [[['where', '5 → 3']], 'Block 3', '601 µs', '<b>The list now points to block 3.</b> The old pages in block 8 are garbage. Nobody can find them any more, but they still take up room.', 'trim'],
    ]),
    D('clean', 'Clean up', 'What an SSD does at night', [
      [[['where', 'who is empty?'], ['page', 'block 8']], 'Block 3', '0 µs', '<b>The number of empty blocks is getting low.</b> The controller looks for the block with the fewest pages that are still needed. That is block 8.', 'clean'],
      [[['r0', 'needed pages']], 'Block 3', '60 µs', '<b>First it reads the few pages in block 8 that are still needed.</b> They belong to another file.', 'clean'],
      [[['move', '0010'], ['w1', '0010']], 'Block 3', '600 µs', '<b>It writes them in an empty block of the other chip.</b> So the SSD writes more than you asked for. That is why a nearly full SSD is slower, and wears out faster.', 'wear'],
      [[['where', 'new place'], ['free', 'block 8']], 'Block 3', '4000 µs', '<b>Then block 8 is erased as a whole, and it goes back to the empty blocks.</b> This is the slowest thing that an SSD does, so it does it when you are not looking.', 'spare'],
    ]),
  ] };
