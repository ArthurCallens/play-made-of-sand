// A motherboard, a phone chip and a graphics chip at work. Pure data, in the same form as chips.js.
import { story } from './chips.js';

const grid = rows => Object.fromEntries(rows.flatMap((r, y) => r.split(' ').map((id, x) => [id, [x * 3.6, y * 3.9, 2.8, 2.2]])));

// ---- the motherboard ----
const BL = {
  volt: { from: 'power', to: 'cpu', at: [[4.4, 2.2], [4.4, 3.9]] }, want: { from: 'cpu', to: 'power', at: [[5.6, 3.9], [5.6, 2.2]] }, blow: { from: 'power', to: 'fan', at: [[3.6, 1.1], [2.8, 1.1]] },
  tick: { from: 'clock', to: 'cpu', at: [[7.2, 1.4], [6.8, 1.4], [6.8, 4.4], [6.4, 4.4]] },
  ask: { from: 'cpu', to: 'ram', at: [[3.6, 4.5], [2.8, 4.5]] }, data: { from: 'ram', to: 'cpu', at: [[2.8, 5.5], [3.6, 5.5]] }, draw: { from: 'cpu', to: 'gpu', at: [[6.4, 5.3], [7.2, 5.3]] },
  read: { from: 'cpu', to: 'ssd', at: [[3.9, 6.1], [3.9, 6.6], [1, 6.6], [1, 7.8]] }, file: { from: 'ssd', to: 'cpu', at: [[2, 7.8], [2, 7.1], [4.4, 7.1], [4.4, 6.1]] },
  down: { from: 'cpu', to: 'hub', at: [[5, 6.1], [5, 7.8]] }, up: { from: 'hub', to: 'cpu', at: [[5.8, 7.8], [5.8, 6.1]] },
  talk: { from: 'hub', to: 'usb', at: [[6.4, 8.4], [7.2, 8.4]] }, hear: { from: 'usb', to: 'hub', at: [[7.2, 9.4], [6.4, 9.4]] },
};
const B = (...a) => story(BL, ...a);
export const BOARDMAP = { now: ['What happens', 'Time so far'], PLACE: grid(['fan power clock', 'ram cpu gpu', 'ssd hub usb']), LINKS: BL,
  parts: [
    { id: 'fan', name: 'Fan', color: '#66788a', level: 'fan', what: 'It blows the heat away. It turns faster when the processor gets warmer, but not at every tiny change.' },
    { id: 'power', name: 'Power control', color: '#94602f', level: 'duty', what: 'It makes about 1 volt out of 12 volts, by switching on and off very quickly. It also watches the temperature.' },
    { id: 'clock', name: 'Clock crystal', color: '#c26a10', level: 'blink', what: 'A tiny piece of crystal shakes at a very steady speed. All the clocks in the computer are made from it.' },
    { id: 'ram', name: 'RAM', color: '#1f7f78', course: 'ram', what: 'It is as close to the processor as possible, because every centimeter of wire costs time.' },
    { id: 'cpu', name: 'Processor', color: '#d9772b', level: 'tour', what: 'It sits in a socket with more than a thousand small contacts. Most of them are only there to bring in power.' },
    { id: 'gpu', name: 'Graphics card', color: '#d0567e', course: 'gpu', what: 'It sits in the largest slot. That slot has 16 lanes, and each of them sends one bit after another in both directions.' },
    { id: 'ssd', name: 'SSD', color: '#5a4a9c', course: 'ssd', what: 'It uses the same kind of lanes as the graphics card, but only 4 of them.' },
    { id: 'hub', name: 'Chipset', color: '#8a63d8', level: 'most', what: 'It collects the messages of all slower parts, and it tells the processor who needs help first.' },
    { id: 'usb', name: 'USB sockets', color: '#3f7fa6', level: 'plug', what: 'Here you connect a mouse, a keyboard or a stick. Each socket gives data and power.' },
  ],
  STORIES: [
    B('on', 'Switch on', 'Before the first order', [
      [[['volt', '1 volt']], 'Power', '0.1 s', '<b>You press the button. First, the power control makes the right voltages.</b> Everybody else has to wait until they are steady.', 'duty'],
      [[['tick', 'tick tock']], 'Clock', '0.2 s', '<b>Now the clock crystal gives the beat.</b> Without ticks, no BOX in the whole computer would take in a number.', 'blink'],
      [[['down', 'line 0?'], ['up', 'orders']], 'First orders', '0.3 s', '<b>The processor asks for its very first orders.</b> They are in a small chip that never forgets, and the chipset brings them.', 'boot'],
      [[['ask', '1010'], ['data', '1010']], 'Test the RAM', '2 s', '<b>The processor sends patterns to the RAM and reads them back.</b> It looks for the best moment to listen on every wire. This often takes the most time.', 'receive'],
      [[['read', 'start'], ['file', 'the system']], 'Read the SSD', '5 s', '<b>After that, the operating system comes from the SSD.</b> From here on, it is in charge.', 'loader'],
    ]),
    B('usb', 'Plug in', 'You plug in a USB stick', [
      [[['talk', '5 volts']], 'Power for the stick', '0 ms', '<b>The socket gives the stick power.</b> A small switch checks that there is no short circuit. An “ms” is one thousandth of a second.', 'plug'],
      [[['hear', '1011']], 'It is awake', '100 ms', '<b>The stick wakes up and lets the chipset know that it is there.</b> The bits come one after another over a pair of wires.', 'send'],
      [[['up', 'number 2']], 'The bell rings', '101 ms', '<b>The chipset rings the bell of the processor.</b> When several parts ring at the same time, the most important one goes first.', 'most'],
      [[['down', 'who are you?'], ['talk', 'who are you?']], 'A question', '102 ms', '<b>The operating system asks: who are you?</b> The question has an address, so the other USB parts ignore it.', 'port'],
      [[['hear', 'a stick'], ['up', 'a stick']], 'The answer', '103 ms', '<b>The stick says what it is and how large it is.</b> Now you see it on your screen.', 'mail'],
    ]),
    B('photo', 'A photo', 'From the SSD to the screen', [
      [[['read', 'photo?']], 'Ask', '0 µs', '<b>You open a photo, and the processor asks the SSD for it.</b> A “µs” is one millionth of a second.', 'mail'],
      [[['file', 'parcel 1']], 'Parcel 1', '70 µs', '<b>The photo comes in small parcels over four lanes.</b> Every parcel has a number and a few check bits.', 'send'],
      [[['file', 'parcel 0?']], 'A mistake', '71 µs', '<b>In the next parcel, a bit has fallen over.</b> The check bits do not fit, so the processor says nothing back.', 'oops'],
      [[['file', 'parcel 0']], 'Once more', '72 µs', '<b>The SSD hears no OK, so it sends the parcel again.</b> Because of the number, the processor knows that it is not a new one.', 'again'],
      [[['ask', 'keep this']], 'In the RAM', '75 µs', '<b>The photo goes to the RAM.</b> The processor chip only passes it on, and its cores can do something else.', 'turns'],
      [[['data', 'photo'], ['draw', 'photo']], 'To the card', '90 µs', '<b>Then it goes over 16 lanes to the graphics card.</b> The card puts it on your screen.', 'send'],
    ]),
    B('hot', 'Work hard', 'You start a heavy game', [
      [[['want', 'more!']], 'Hungry', '0 µs', '<b>All cores start to work at once, and they need more current.</b> The processor tells the power control.', 'duty'],
      [[['volt', 'more']], 'More power', '10 µs', '<b>The switches stay on for a larger part of the time.</b> A processor can use more than 100 amperes. That is more than all the sockets in a kitchen together.', 'duty'],
      [[['want', '85 °C']], 'Warm', '10 s', '<b>All that power becomes heat.</b> The processor measures its own temperature, and it passes it on.', 'fan'],
      [[['blow', 'faster']], 'The fan', '11 s', '<b>The fan speeds up.</b> It only slows down again when the chip has become a good deal cooler. Otherwise it would go up and down all the time.', 'fan'],
    ]),
  ] };

// ---- the chip in a phone ----
const HL = {
  turn: { from: 'small', to: 'big', at: [[3.6, 1.1], [2.8, 1.1]] }, bigio: { from: 'big', to: 'net', at: [[2.2, 2.2], [2.2, 3], [4.2, 3], [4.2, 3.9]] },
  toS: { from: 'net', to: 'small', at: [[5.3, 3.9], [5.3, 2.2]] }, fromS: { from: 'small', to: 'net', at: [[4.8, 2.2], [4.8, 3.9]] },
  toN: { from: 'net', to: 'npu', at: [[5.8, 3.9], [5.8, 2.8], [8, 2.8], [8, 2.2]] }, fromN: { from: 'npu', to: 'net', at: [[9.2, 2.2], [9.2, 3.3], [6.2, 3.3], [6.2, 3.9]] },
  toG: { from: 'net', to: 'gpu', at: [[3.6, 4.5], [2.8, 4.5]] }, fromG: { from: 'gpu', to: 'net', at: [[2.8, 5.5], [3.6, 5.5]] }, shot: { from: 'cam', to: 'net', at: [[7.2, 5], [6.4, 5]] },
  sky: { from: 'modem', to: 'net', at: [[2, 7.8], [2, 7.1], [4.2, 7.1], [4.2, 6.1]] }, keep: { from: 'net', to: 'mem', at: [[4.8, 6.1], [4.8, 7.8]] }, get: { from: 'mem', to: 'net', at: [[5.4, 7.8], [5.4, 6.1]] },
  bell: { from: 'net', to: 'pm', at: [[6.1, 6.1], [6.1, 6.9], [7.9, 6.9], [7.9, 7.8]] }, wakeC: { from: 'pm', to: 'cam', at: [[8.9, 7.8], [8.9, 6.1]] }, wakeN: { from: 'pm', to: 'npu', at: [[10, 8.9], [10.3, 8.9], [10.3, 1.1], [10, 1.1]] },
};
const H = (...a) => story(HL, ...a);
export const PHONECHIP = { now: ['Awake', 'Power used'], PLACE: grid(['big small npu', 'gpu net cam', 'modem mem pm']), LINKS: HL,
  parts: [
    { id: 'big', name: 'Big cores', color: '#d9772b', level: 'ready', what: 'They are fast, because they do several orders at once and do not wait in line. But they use a lot of power, so they sleep most of the time.' },
    { id: 'small', name: 'Small cores', color: '#c26a10', level: 'pipe', what: 'They are simple and slow, and they need very little power. They do all the small jobs.' },
    { id: 'npu', name: 'AI calculator', color: '#8a63d8', level: 'mac', what: 'It can only multiply and add, but it does that thousands of times at every tick. It is often called an NPU.' },
    { id: 'gpu', name: 'Graphics', color: '#d0567e', course: 'gpu', what: 'This is a complete graphics chip, but it sits on the same piece of silicon.' },
    { id: 'net', name: 'Network and cache', color: '#1f7f78', level: 'hit', what: 'All parts are connected here. It also has a large cache that everybody shares.' },
    { id: 'cam', name: 'Camera part', color: '#3f7fa6', level: 'bright', what: 'It turns millions of raw numbers from the camera into a picture, faster than any core could.' },
    { id: 'modem', name: 'Modem', color: '#66788a', level: 'receive', what: 'It turns radio waves into bits, and bits into radio waves.' },
    { id: 'mem', name: 'Memory controller', color: '#2f8f5b', level: 'first', what: 'It talks to the RAM. In a phone, the RAM often lies right on top of the chip, to keep the wires short.' },
    { id: 'pm', name: 'Power manager', color: '#94602f', level: 'doze', what: 'It decides who may wake up, and it switches off everybody who has nothing to do.' },
  ],
  STORIES: [
    H('pocket', 'In your pocket', 'A message arrives', [
      [[], 'Almost nobody', '0.01 watts', '<b>Your phone is in your pocket.</b> Nearly the whole chip is dark. Only the power manager and a small part of the modem are awake.', 'doze'],
      [[['sky', '1011']], 'Modem', '0.2 watts', '<b>A message comes in through the air.</b> The modem turns the radio waves into bits.', 'receive'],
      [[['bell', 'work!'], ['toS', 'message']], 'One small core', '0.4 watts', '<b>One small core wakes up.</b> It is strong enough for this job. The big cores do not notice anything.', 'bell'],
      [[['fromS', 'message'], ['keep', 'message']], 'One small core', '0.4 watts', '<b>It stores the message in the RAM, and your phone buzzes.</b>', 'mail'],
      [[['bell', 'done']], 'Almost nobody', '0.01 watts', '<b>The power manager waits for a moment to see if more work comes. Then it turns off the light again.</b> That is why your battery lasts a whole day.', 'doze'],
    ]),
    H('snap', 'Take a photo', 'Four parts work together', [
      [[['wakeC', 'wake up'], ['wakeN', 'wake up']], 'Camera and AI', '1 watt', '<b>You open the camera.</b> The power manager wakes up exactly the parts that are needed.', 'doze'],
      [[['shot', '12 million']], 'Camera part', '2 watts', '<b>The camera part gets 12 million numbers.</b> It makes them brighter, removes spots, and turns them into colors.', 'bright'],
      [[['toN'], ['fromN', 'a face!']], 'AI calculator', '3 watts', '<b>The AI calculator looks for faces.</b> It multiplies and adds billions of times. A normal core could also do that, but it would need much more power.', 'nerve'],
      [[['keep', 'photo']], 'Memory', '2 watts', '<b>The photo goes to the RAM, and after that to the storage.</b>', 'mail'],
      [[['bell', 'done']], 'One small core', '0.4 watts', '<b>All special parts go to sleep again.</b> A modern chip is full of parts that are very good at one thing, and that are dark for the rest of the time.', 'doze'],
    ]),
    H('play', 'Play a game', 'The biggest job of the day', [
      [[['turn', 'your turn']], 'A big core', '2 watts', '<b>You start a game.</b> That is too much for a small core, so it hands the job over to a big one.', 'swap'],
      [[['get', 'orders'], ['bigio', 'orders']], 'A big core', '3 watts', '<b>The big core takes in many orders at once.</b> Every order starts as soon as its numbers are ready.', 'ready'],
      [[['toG', 'triangles']], 'Graphics', '5 watts', '<b>The graphics part gets the triangles of the picture.</b> It uses the same RAM as the cores, so nothing has to be copied.', 'tri'],
      [[['fromG', 'pixels'], ['keep', 'picture']], 'Graphics', '5 watts', '<b>It draws 60 or 120 pictures per second.</b> Five watts is a lot for something in your hand.', 'frame'],
      [[['bell', 'too hot'], ['turn', 'slower']], 'Everybody, but slower', '3 watts', '<b>After some minutes, the phone gets warm. It has no fan, so the power manager slows everybody down.</b> That is why a long game sometimes becomes less smooth.', 'fan'],
    ]),
  ] };

// ---- the graphics chip ----
const GL = {
  order: { from: 'cpu', to: 'read', at: [[2.8, 1.1], [3.6, 1.1]] }, tris: { from: 'read', to: 'corner', at: [[6.4, 1.1], [7.2, 1.1]] }, flat: { from: 'corner', to: 'rast', at: [[8.6, 2.2], [8.6, 3.9]] },
  far: { from: 'rast', to: 'depth', at: [[8.1, 6.1], [8.1, 7.8]] }, near: { from: 'depth', to: 'rast', at: [[9.1, 7.8], [9.1, 6.1]] }, work: { from: 'rast', to: 'cores', at: [[7.2, 5], [6.4, 5]] },
  look: { from: 'cores', to: 'tex', at: [[3.6, 4.5], [2.8, 4.5]] }, color: { from: 'tex', to: 'cores', at: [[2.8, 5.5], [3.6, 5.5]] }, fetch: { from: 'vram', to: 'tex', at: [[3.6, 8.3], [3.2, 8.3], [3.2, 6.9], [1.4, 6.9], [1.4, 6.1]] },
  paint: { from: 'cores', to: 'vram', at: [[4.5, 6.1], [4.5, 7.8]] }, load: { from: 'vram', to: 'cores', at: [[5.5, 7.8], [5.5, 6.1]] }, show: { from: 'vram', to: 'screen', at: [[3.6, 9.3], [2.8, 9.3]] }, job: { from: 'read', to: 'cores', at: [[5, 2.2], [5, 3.9]] },
};
const V = (...a) => story(GL, ...a);
export const GPUCHIP = { now: ['It works on', 'How many'], PLACE: grid(['cpu read corner', 'tex cores rast', 'screen vram depth']), LINKS: GL,
  parts: [
    { id: 'cpu', name: 'Processor', color: '#d9772b', level: 'tour', what: 'It runs the game. It decides where everybody is, and then it sends a list of orders to the graphics chip.' },
    { id: 'read', name: 'Order reader', color: '#8a63d8', level: 'duet', what: 'It reads the list of the processor, cuts the work into pieces, and gives them to the calculators.' },
    { id: 'corner', name: 'Corner mover', color: '#c26a10', level: 'mul', what: 'It calculates where the three corners of every triangle are on the flat screen. For this it needs a lot of multiplying.' },
    { id: 'tex', name: 'Picture reader', color: '#3f7fa6', level: 'paint', what: 'It looks up the color of a place in a picture, for example of a brick wall.' },
    { id: 'cores', name: 'Calculators', color: '#d0567e', level: 'lanes', what: 'There are thousands of them. They work in groups, and all lanes of a group follow the same order.' },
    { id: 'rast', name: 'Pixel finder', color: '#2f8f5b', level: 'tri', what: 'It finds out which pixels are inside a triangle.' },
    { id: 'screen', name: 'Screen sender', color: '#66788a', level: 'scan', what: 'It sends the finished picture to the screen, pixel by pixel and row by row.' },
    { id: 'vram', name: 'Picture memory', color: '#1f7f78', course: 'ram', what: 'This is RAM that sits right next to the chip. It is made for moving a lot at once.' },
    { id: 'depth', name: 'Depth check', color: '#5a4a9c', level: 'depth', what: 'It remembers for every pixel how far away the nearest shape is.' },
  ],
  STORIES: [
    V('draw', 'One triangle', 'From three corners to pixels', [
      [[['order', 'draw!']], 'A list', '1 million triangles', '<b>The game says what has to be drawn.</b> A tree, a car or a face is just a long list of triangles.', 'mail'],
      [[['tris', '3 corners']], 'Corners', '3 for each triangle', '<b>The corners are somewhere in a 3D world.</b> The corner mover calculates where they are on your flat screen.', 'mul'],
      [[['flat', 'on the screen']], 'One triangle', '200 pixels', '<b>Now the pixel finder looks which pixels are inside.</b> It checks the three sides of the triangle for every pixel.', 'tri'],
      [[['far'], ['near', 'in front']], 'Depth', '120 of 200 are in front', '<b>Is there already something in front of it?</b> Pixels that nobody will see are thrown away before the hard work starts.', 'depth'],
      [[['work', '120 pixels']], 'Colors', '120 pixels at once', '<b>The calculators get the pixels that are left.</b> They all follow the same orders, each for its own pixel.', 'lanes'],
      [[['paint', 'colors']], 'The hidden picture', '120 pixels', '<b>The colors go to a picture that you cannot see yet.</b> And then a million other triangles follow.', 'frame'],
    ]),
    V('wall', 'A brick wall', 'Where the color of a pixel comes from', [
      [[['look', 'U 3, V 2']], 'Which stone?', '1 place', '<b>A calculator works on a pixel of a wall.</b> It knows which place of the brick picture belongs there: column 3 and row 2.', 'paint'],
      [[['fetch', '4 colors']], 'The brick picture', '4 neighbors', '<b>The picture reader calculates the place in the memory.</b> It takes four colors that are next to each other.', 'paint'],
      [[['color', 'red']], 'The brick picture', '1 color', '<b>It mixes the four colors into one.</b> That is why the wall does not look like blocks when you stand close to it.', 'mac'],
      [[['paint', 'dark red']], 'Light', '1 pixel', '<b>The calculator adds the light, but never above white.</b> The pixel is done. Your screen has millions of them.', 'bright'],
    ]),
    V('screen', 'To the screen', 'Sixty times per second', [
      [[['paint', 'last pixels']], 'The hidden picture', '2 million pixels', '<b>The last lanes finish their work.</b> The others wait, because nobody may show a picture that is only half done.', 'meet'],
      [[['show', 'row 0']], 'Change places', '2 pictures', '<b>Now the two pictures change places.</b> The new one goes to the screen, and the old one becomes the hidden one.', 'frame'],
      [[['show', 'x, y']], 'Row after row', '120 million per second', '<b>The screen sender counts through all pixels.</b> At the end of a row it goes on with the next one.', 'scan'],
      [[['show', 'pointer']], 'The mouse', '1 pointer', '<b>On the way, it puts the mouse pointer on top.</b> The picture in the memory does not change.', 'cursor'],
    ]),
    V('ai', 'Think', 'The same chip as an AI', [
      [[['order', 'a question']], 'Your question', '10 words', '<b>You ask an AI something.</b> The words have become numbers, and the processor sends them to the graphics chip.', 'keys'],
      [[['load', 'weights']], 'The weights', '10 billion numbers', '<b>The picture memory holds no pictures now, but weights.</b> These are the numbers that the AI has learned.', 'nerve'],
      [[['job', 'multiply, add']], 'One layer', 'thousands at once', '<b>Every calculator does the same thing: multiply, and add to the total.</b> That is exactly what this chip was made for.', 'mac'],
      [[['paint', 'results'], ['load', 'next weights']], 'The next layer', '50 layers', '<b>When all of them are done, the next layer begins.</b> The answers of one layer are the inputs of the next one.', 'meet'],
      [[['paint', 'one word']], 'The answer', '1 word', '<b>After the last layer, the AI has chosen one word.</b> For the next word, everything starts again. So a long answer takes trillions of calculations.', 'nerve'],
    ]),
  ] };
