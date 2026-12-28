// The whole computer: its parts, the wires between them, and the stories that run through them. Pure data and functions.
// PLACE: [x, y, width, height] on a field of 10 by 10, like in work.js.
export const PLACE = {
  keys: [0, 0, 2.8, 2.2], rom: [3.6, 0, 2.8, 2.2], screen: [7.2, 0, 2.8, 2.2],
  hub: [0, 3.9, 2.8, 2.2], cpu: [3.6, 3.9, 2.8, 2.2], gpu: [7.2, 3.9, 2.8, 2.2],
  ssd: [0, 7.8, 2.8, 2.2], ram: [3.6, 7.8, 2.8, 2.2], power: [7.2, 7.8, 2.8, 2.2],
};
export const LINKS = {
  key: { from: 'keys', to: 'hub', at: [[1.4, 2.2], [1.4, 3.9]] },
  bell: { from: 'hub', to: 'cpu', at: [[2.8, 4.3], [3.6, 4.3]] },
  ask: { from: 'cpu', to: 'hub', at: [[3.6, 5], [2.8, 5]] },
  tell: { from: 'hub', to: 'cpu', at: [[2.8, 5.7], [3.6, 5.7]] },
  first: { from: 'rom', to: 'cpu', at: [[5, 2.2], [5, 3.9]] },
  want: { from: 'hub', to: 'ssd', at: [[0.4, 6.1], [0.4, 7.8]] },
  put: { from: 'hub', to: 'ssd', at: [[0.9, 6.1], [0.9, 7.8]] },
  file: { from: 'ssd', to: 'hub', at: [[1.9, 7.8], [1.9, 6.1]] },
  copy: { from: 'hub', to: 'ram', at: [[2.4, 6.1], [2.4, 7.1], [4, 7.1], [4, 7.8]] },
  out: { from: 'ram', to: 'hub', at: [[3.6, 8.9], [3.2, 8.9], [3.2, 6.6], [1.4, 6.6], [1.4, 6.1]] },
  line: { from: 'cpu', to: 'ram', at: [[4.6, 6.1], [4.6, 7.8]] },
  order: { from: 'ram', to: 'cpu', at: [[5.2, 7.8], [5.2, 6.1]] },
  store: { from: 'cpu', to: 'ram', at: [[5.8, 6.1], [5.8, 7.8]] },
  draw: { from: 'cpu', to: 'gpu', at: [[6.4, 4.6], [7.2, 4.6]] },
  picture: { from: 'ram', to: 'gpu', at: [[6.4, 8.9], [6.9, 8.9], [6.9, 6.6], [8.6, 6.6], [8.6, 6.1]] },
  show: { from: 'gpu', to: 'screen', at: [[8.6, 3.9], [8.6, 2.2]] },
  plus: { from: 'power', to: 'cpu', at: [[8, 7.8], [8, 7.2], [6.6, 7.2], [6.6, 5.5], [6.4, 5.5]] },
};

// A step: what happens on which wires. who: the program that the processor is running. ram: what is in the memory. made: the level where the player built this.
export const S = (links, who, ram, text, made) => ({ links, who, ram, text, made, parts: [...new Set(links.flatMap(([id]) => [LINKS[id].from, LINKS[id].to]))] });
const OS = 'Operating system';
export const STORIES = [
  { id: 'start', name: 'Switch on', about: 'What happens when you press the power button', steps: [
    S([['plus', 'on']], 'Nothing yet', 'Empty', '<b>You press the power button.</b> All parts get power, and the clock starts to tick. The RAM is empty, because it forgets everything without power.', 'power'),
    S([['first', 'line 0']], 'Start-up program', 'Empty', '<b>The processor always starts at line 0, and that line is in the ROM.</b> This small chip never forgets, so there is always a first program.', 'boot'),
    S([['ask', 'read'], ['want', 'place 0']], 'Start-up program', 'Empty', '<b>The start-up program looks for the operating system.</b> It asks the SSD for the first piece.', 'port'),
    S([['file', '1011…'], ['copy', '1011…']], 'Start-up program', OS, '<b>The operating system comes from the SSD and goes into the RAM.</b> It is a list of numbers, like every program.', 'loader'),
    S([['line', 'line 4'], ['order', 'JUMP']], OS, OS, '<b>The processor jumps to the RAM.</b> From now on, the operating system is in charge. It fills in its lists, and it starts the alarm clock for the turns.', 'cpu'),
    S([['draw', 'draw'], ['show', 'colors']], OS, OS, '<b>The graphics chip draws the start screen.</b> Your computer is ready, and it waits for you.', 'window'),
  ] },
  { id: 'open', name: 'Open an app', about: 'From your finger to a game on the screen', steps: [
    S([['key', 'Enter']], OS, OS, '<b>You choose a game and press Enter.</b> The key lets current through. The keyboard turns this into the number of the key, and sends its bits one after another.', 'keys'),
    S([['bell', '1']], OS, OS, '<b>The bell rings: an interrupt.</b> The processor writes down where it was, and jumps to the piece of the operating system that reads keys.', 'bell'),
    S([['ask', 'which key?'], ['tell', '13']], OS, OS, '<b>The processor asks which key it was, and gets a number.</b> Number 13 is Enter. So the operating system knows that you want to open the game.', 'port'),
    S([['ask', 'read'], ['want', 'place 7']], OS, OS, '<b>The operating system finds the game in its list of files.</b> It asks the SSD for the first place of that file, and then for all the others.', 'chain'),
    S([['file', '1011…'], ['copy', '1011…']], OS, `${OS}, game`, '<b>The game goes from the SSD to the RAM.</b> The processor does not copy it by itself. The traffic controller does that, so the processor can do other work.', 'loader'),
    S([['bell', '1']], OS, `${OS}, game`, '<b>The bell rings again: the copy is ready.</b> The operating system gives the game its own room in the memory, and it puts the game in the list of apps that want a turn.', 'virt'),
    S([['line', 'line 1'], ['order', 'LOAD']], 'Game', `${OS}, game`, '<b>The game gets its first turn.</b> The processor asks for line 1, and an order comes back. Its bits open and close the wires inside the processor.', 'decode'),
    S([['draw', '900 triangles']], 'Game', `${OS}, game`, '<b>The game works out where everything stands, and leaves the drawing to the graphics chip.</b> It only sends a list of triangles.', 'mac'),
    S([['picture', 'grass, sky']], 'Game', `${OS}, game`, '<b>The graphics chip reads the pictures of the grass and the sky.</b> Thousands of small calculators work out the color of every pixel.', 'depth'),
    S([['show', '8 million pixels']], 'Game', `${OS}, game`, '<b>The first picture of the game is on your screen.</b> After this one, a new picture follows 60 times per second.', 'frame'),
  ] },
  { id: 'both', name: 'Two apps', about: 'How music and a game run at the same time on one core', steps: [
    S([['line', 'line 40'], ['order', 'ADD']], 'Game', `${OS}, game, music`, '<b>The game is running.</b> The music app is in the RAM too, but it is asleep. It does not know that.', 'fence'),
    S([['line', 'line 41'], ['order', 'SUB']], 'Game', `${OS}, game, music`, '<b>Meanwhile the alarm clock in the processor is counting.</b> The game has had its time.', 'timer'),
    S([['store', 'line 42']], OS, `${OS}, game, music`, '<b>The alarm rings, and the operating system takes over.</b> It writes down that the game was at line 42, together with all its registers.', 'swap'),
    S([['line', 'who is next?'], ['order', 'music']], OS, `${OS}, game, music`, '<b>The operating system looks in its list who wants a turn.</b> The music app has work to do: the speaker needs new sound soon.', 'wake'),
    S([['order', 'line 7']], OS, `${OS}, game, music`, '<b>The line and the registers of the music app come back.</b> It goes on at line 7, where it stopped the last time.', 'swap'),
    S([['line', 'line 7'], ['order', 'LOAD']], 'Music', `${OS}, game, music`, '<b>Now the music app is running.</b> It works out a small piece of sound and puts it in the RAM. That is enough for the next moment, so the music does not stop.', 'rota'),
    S([['store', 'line 9'], ['order', 'line 42']], OS, `${OS}, game, music`, '<b>The music app has nothing left to do, so it gives its turn away.</b> The line of the music is saved, and the line of the game comes back.', 'timer'),
    S([['line', 'line 42'], ['order', 'STORE']], 'Game', `${OS}, game, music`, '<b>The game goes on at line 42, as if nothing had happened.</b> All of this took much less than one hundredth of a second. A chip with 8 cores can do this 8 times next to each other.', 'rota'),
  ] },
  { id: 'save', name: 'Save a file', about: 'Why an app always has to ask', steps: [
    S([['store', 'score 30']], 'Game', `${OS}, game`, '<b>The game wants to save your score.</b> First it puts the score in its own room in the RAM. When the power goes off now, the score is lost.', 'fence'),
    S([['line', 'please save'], ['order', 'yes']], OS, `${OS}, game`, '<b>The game may not touch the SSD by itself, so it asks.</b> The bit for the operating system goes on, and the processor jumps to it. It checks if the game may write in this file.', 'mode'),
    S([['ask', 'write'], ['want', 'place 12']], OS, `${OS}, game`, '<b>The operating system looks for a free place, and adds it to the list of the file.</b> The SSD gets the order to write there.', 'chain'),
    S([['out', '11110'], ['put', '11110']], 'Game', `${OS}, game`, '<b>The score goes from the RAM to the SSD.</b> 30 is 11110. Meanwhile the game goes on, because writing takes a long time for a processor.', 'pulse'),
    S([['bell', '1']], OS, `${OS}, game`, '<b>The bell rings: the score has been written.</b> The SSD keeps the electrons locked up, also without power. Tomorrow your score is still there.', 'bell'),
  ] },
];
