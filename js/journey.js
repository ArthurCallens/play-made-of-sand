// Two long journeys over the map of the whole computer, step by step: switching on, and a piece of code from the keyboard to the SSD and back.
// The same form as the stories in machine.js.
import { S } from './machine.js';

const ROM = 'Start-up program', OS = 'Operating system', YOU = 'Text app', TR = 'Compiler', MY = 'Your program';
export const STARTING = [
  { id: 'first', name: 'First program', about: 'From the button to the first orders', steps: [
    S([['plus', 'on']], 'Nothing yet', 'Empty', '<b>You press the power button.</b> All parts get power, and the clock starts to tick. The RAM is empty: it forgot everything when the power went off.', 'power'),
    S([['first', 'line 0']], ROM, 'Empty', '<b>The processor is built in such a way that it always starts at line 0.</b> The wires for line 0 lead to a small chip on the motherboard: the ROM. So there is always a first order.', 'boot'),
    S([['first', 'STORE']], ROM, 'Empty', '<b>Now the processor follows the program in the ROM, one line at every tick.</b> The factory put that code in the chip, and the chip keeps it without power. This is not the operating system yet.', 'trace'),
    S([['store', '1010'], ['order', '1010']], ROM, 'Test numbers', '<b>The start-up program tests the RAM.</b> It writes numbers in it, and it reads them back.', 'more'),
    S([['ask', 'who is there?'], ['tell', 'an SSD']], ROM, 'Test numbers', '<b>Then it looks which parts are connected.</b> It finds an SSD, and there it has to look for the operating system.', 'port'),
  ] },
  { id: 'fetch', name: 'Fetch it', about: 'How the operating system gets into the RAM', steps: [
    S([['ask', 'piece 1']], ROM, 'Empty', '<b>The operating system is a row of files on the SSD.</b> The start-up program puts the number of the first piece in a mailbox of the SSD. That is one STORE order.', 'starter'),
    S([['want', 'piece 1']], ROM, 'Empty', '<b>The SSD has its own small processor.</b> That one looks up in which cells piece 1 is, and it feels which of those cells hold electrons.', 'remap'),
    S([['file', '1011…'], ['copy', '1011…']], ROM, 'Piece 1', '<b>The bits travel as high and low voltages to the RAM.</b> A high voltage fills a tiny bucket, and a low voltage leaves it empty. The original stays on the SSD.', 'loader'),
    S([['ask', 'busy?'], ['tell', 'ready']], ROM, 'Piece 1', '<b>Meanwhile, the start-up program asks again and again if the SSD is ready.</b> It has nothing else to do.', 'starter'),
    S([['line', 'is it real?'], ['order', '1011…']], ROM, 'Piece 1', '<b>It checks if piece 1 is really from the maker of the system.</b> If somebody has changed it, the computer stops here.', 'check'),
    S([['line', 'line 12'], ['order', 'LOAD']], OS, 'Piece 1', '<b>The last line of the start-up program is a JUMP to the RAM.</b> This is the big moment. From now on, the processor follows the code of the operating system. The ROM has done its job.', 'cpu'),
  ] },
  { id: 'system', name: 'Start it', about: 'The operating system prepares everything', steps: [
    S([['ask', 'piece 2, 3…'], ['want', 'piece 2, 3…']], OS, 'Piece 1', '<b>Piece 1 is just large enough to fetch all the other pieces.</b> So the operating system copies the rest of itself.', 'fetchall'),
    S([['file', '1011…'], ['copy', '1011…']], OS, 'The core of the system', '<b>Now its core is in the RAM, and it stays there until you switch off.</b> In that core is the code that shares out the memory, the turns and the files.', 'loader'),
    S([['file', 'drivers'], ['copy', 'drivers']], OS, 'The core, drivers', '<b>The drivers come from the SSD too.</b> Each driver is a piece of code that knows how to talk to one part, such as the graphics chip or the keyboard.', 'driver'),
    S([['file', 'list of files'], ['copy', 'list of files']], OS, 'The core, drivers, list', '<b>It copies the list of files.</b> That list says for every file in which places of the SSD it is, and which places are still free.', 'chain'),
    S([['store', 'who gets the bell?']], OS, 'The core, drivers, list', '<b>It writes down which line must run when a bell rings.</b> There is one line for a key, one for the SSD, and one for the alarm clock. That is how it gets the processor back every time.', 'bell'),
    S([['draw', 'draw'], ['show', 'start screen']], OS, 'The core, drivers, list', '<b>The start screen appears.</b> The operating system now waits for you. It is not a boss who watches all the time. It is code that runs when a bell rings or when an app asks for something.', 'frame'),
  ] },
];

const own = x => `${OS}, ${x}`;
export const CODING = [
  { id: 'type', name: 'Type it', about: 'How your code gets into the RAM', steps: [
    S([['key', 'A']], YOU, own('text app'), '<b>You write a program, and its first line is ADD 3.</b> You press the A. The keyboard turns that key into a number, and it sends the bits one after another.', 'keys'),
    S([['bell', '1']], OS, own('text app'), '<b>The bell rings, so the processor leaves the text app for a moment.</b> It jumps to the line that the operating system wrote down for keys. That is the start of the keyboard driver.', 'bell'),
    S([['ask', 'which key?'], ['tell', '65']], OS, own('text app'), '<b>The driver asks which key it was, and it gets 65.</b> That is the number of the letter A in every computer in the world.', 'port'),
    S([['store', '65']], OS, own('text app, 65'), '<b>With a STORE order, the number goes into the room of the text app in the RAM.</b> 65 is 01000001, so two buckets are filled and six stay empty.', 'sense'),
    S([['draw', 'A'], ['show', 'A']], YOU, own('text app, 65'), '<b>The text app goes on, and it lets the graphics chip draw an A.</b> The other letters follow in the same way: 65 68 68 32 51. That is ADD 3. If the power goes off now, your text is lost.', 'paint'),
  ] },
  { id: 'save', name: 'Save it', about: 'How your text gets onto the SSD', steps: [
    S([['store', 'please save'], ['order', 'ask the system']], YOU, own('your text'), '<b>You press Save. The text app may not touch the SSD, so it leaves a request.</b> Then it gives a special order that means: operating system, please help. This is called a system call.', 'mode'),
    S([['line', 'allowed?'], ['order', 'yes']], OS, own('your text'), '<b>The processor jumps to the code of the operating system, and that code gets extra rights.</b> First it checks if the text app may write here.', 'mode'),
    S([['line', 'free place?'], ['order', 'place 20']], OS, own('your text'), '<b>It looks in the list of files for a free place.</b> Place 20 is free, so it writes down that your text will be there.', 'chain'),
    S([['ask', 'write 20'], ['want', 'write 20']], OS, own('your text'), '<b>Now the driver of the SSD takes over.</b> It puts three things in the mailboxes: where the bits are in the RAM, how many there are, and that they have to go to place 20.', 'driver'),
    S([['out', '01000001'], ['put', '01000001']], YOU, own('your text'), '<b>The bits go from the RAM to the SSD, without the processor.</b> So the processor can go back to the text app in the meantime.', 'mail'),
    S([['put', '01000001']], YOU, own('your text'), '<b>Inside the SSD, small pushes put electrons in every cell that must be 0.</b> A cell that must be 1 stays empty. The electrons are locked up in glass, so they also stay there without power.', 'pulse'),
    S([['bell', '1']], OS, own('your text'), '<b>The SSD rings the bell: done.</b> The operating system saves its list of files too. Without that list, nobody would ever find your text again.', 'bell'),
  ] },
  { id: 'translate', name: 'Translate it', about: 'How your text becomes orders', steps: [
    S([['ask', 'compiler'], ['want', 'compiler']], OS, own('text'), '<b>The processor cannot follow letters, so you start the compiler.</b> That is a program that translates. Its own code is a file on the SSD, just like any app.', 'chain'),
    S([['file', '1011…'], ['copy', '1011…']], OS, own('compiler'), '<b>The operating system lets the SSD copy the compiler to the RAM.</b> It gives it a room of its own, and a turn on the processor.', 'virt'),
    S([['line', 'line 1'], ['order', 'ask the system']], TR, own('compiler'), '<b>Now the processor follows the code of the compiler.</b> The first thing it needs is your text. It may not read the SSD, so it asks the operating system.', 'mode'),
    S([['file', '65 68 68'], ['copy', '65 68 68']], OS, own('compiler, text'), '<b>The driver fetches your text from place 20.</b> It goes to the room of the compiler in the RAM.', 'driver'),
    S([['line', 'which letter?'], ['order', '65 68 68']], TR, own('compiler, text'), '<b>The compiler reads the letters one by one, and compares them with the words that it knows.</b> 65 68 68 is ADD, and 51 is the number 3.', 'spell'),
    S([['store', '00 0011']], TR, own('compiler, orders'), '<b>It writes the order as bits: 00 is ADD, and 0011 is 3.</b> Those are the six bits of a line for your own processor. For now, they are only in the RAM.', 'compile'),
    S([['store', 'please save'], ['order', 'ask the system']], TR, own('compiler, orders'), '<b>The compiler cannot put anything on the SSD by itself.</b> So it does the same as the text app: it asks the operating system to make a new file.', 'mode'),
    S([['ask', 'write 24'], ['want', 'write 24']], OS, own('compiler, orders'), '<b>The operating system finds a free place, and its driver tells the SSD: write in place 24.</b>', 'driver'),
    S([['out', '000011'], ['put', '000011']], OS, own('compiler, orders'), '<b>The orders go into the cells of the SSD.</b> Now there are three files: the compiler, your text, and your program. For the SSD they are all the same: just bits.', 'pulse'),
  ] },
  { id: 'run', name: 'Run it', about: 'How the orders get into the processor', steps: [
    S([['key', 'Enter'], ['bell', '1']], OS, own('nothing else'), '<b>You open your program.</b> The keyboard rings the bell, and the operating system looks in its list of files. Your program is in place 24.', 'chain'),
    S([['ask', 'read 24'], ['want', 'read 24']], OS, own('nothing else'), '<b>The driver tells the SSD: copy place 24 to the RAM.</b> The start-up program did the same this morning. But that one is not needed any more. Now the operating system does it.', 'driver'),
    S([['file', '000011'], ['copy', '000011']], OS, own('your program'), '<b>The SSD feels which cells have electrons, and it turns that back into voltages.</b> In the RAM, they fill the buckets of the row that is open.', 'col'),
    S([['store', 'start at line 0']], OS, own('your program'), '<b>The operating system puts your program in the list of apps that want a turn.</b> Then it puts the number of your first line in the line counter of the processor. That is all it takes to start a program.', 'swap'),
    S([['line', 'line 0'], ['order', '00 0011']], MY, own('your program'), '<b>The processor asks for your first line, and six voltages come back.</b> The first two go to the block that reads orders. 00 opens the wires for ADD.', 'decode'),
    S([['store', '3']], MY, own('your program'), '<b>The other four, 0011, go straight into the ALU.</b> It adds 3, and at the next tick the total is 3. Your letters have become electricity that does something.', 'run'),
    S([['draw', '3'], ['show', '3']], OS, own('your program'), '<b>Your program asks the operating system to show the answer.</b> A driver passes it on to the graphics chip, and there it is: a 3 on your screen.', 'mode'),
  ] },
];
