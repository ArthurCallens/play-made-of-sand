# Made of Sand

A game that starts with one atom and ends with a whole computer that you built yourself. It is written for people who know nothing about electronics.

First you place atoms in a crystal. Then you **draw on silicon with your finger**: wires, diodes, a rectifier, transistors, an inverter and a NAND gate. There are no settings. The drawing is simulated as a real circuit, so electrons run through whatever shape is there. Length and width are simply how you draw.

There are 153 levels in eight courses, and 29 short practice levels in between. Every course has its own page on the start screen, and they open one after another.

| Course | Levels | What you make |
|---|---|---|
| CPU | 63 | From one atom to diodes, switches, gates, adders, memory, a processor that runs your own programs, a pipeline and a cache. It ends with a map of a whole core that you can open, part by part, down to the atoms. |
| Modern chips | 12 | A tiny NAND, a NOR, a tiny XOR, fins, nanosheets, two transistors on top of each other, printing in layers, chips with a broken core, starting orders early, and sleeping to save power. It ends with a map of a phone chip at work. |
| GPU | 15 | Comparing numbers, drawing a rectangle and a triangle, finding out what stands in front, pictures on walls, multiplying, many lanes with one order that wait for each other, a tiny brain cell, the mouse pointer, and getting the picture on the screen. It ends with a map of a graphics chip at work. |
| RAM | 14 | Buckets that share a wire, picking a row and a column, a driver that can let go, writing back what you read, refreshing in time, bursts, two numbers per tick, banks, the best order, and a memory that repairs its own errors. It ends with a map of a whole memory at work. |
| SSD | 14 | Cells on a string, two and three bits in one cell, votes, finding a lost bit, bad blocks, writing in small steps, sharing the wear, never writing twice, surviving a power cut, waiting in line, and cleaning up. It ends with a map of a whole SSD at work. |
| Motherboard | 14 | A shared wire with a pull-up, addresses, taking turns, who goes first, sending bits one after another, finding the start of a message, checking it, ignoring copies, switching USB power, making 1 volt, a fan, and a mailbox between two parts. It ends with a map of a motherboard at work. |
| Software | 15 | A key that becomes a number, translating code into orders, loading and starting, interrupts, apps that take turns, and what an operating system does with the chip |
| The whole computer | 6 | Every step from the power button to the start screen, a start-up program that you write yourself, a driver for the SSD, the journey of a line of code from the keyboard to the SSD and into the processor, and a map of the whole computer at work |

Around the courses:

- **Your own computer** stands on a desk on the start screen. Every finished course puts its part in it. The power button shows how far it gets, and with all parts it starts.
- **Your choices count.** The speed, size and power use of the processor are worked out from the player's own drawing and blocks. It is a simple model, in `js/specs.js`.
- **Credits** are earned by playing, and pay for hints and solutions. They never cost real money. The balance is worked out from the save, so nothing can be paid twice.
- **Challenges:** 16 optional puzzles, two per course, with a limit on the number of blocks or lines.
- **The end:** a player who finishes all eight courses walks back from the screen to their first atom, names their computer, keeps a picture of their chip, and can play Snake on it. Whoever also solves all challenges gets a golden processor.
- **The workshop:** free boards and programs without a task, with three places for each kind.
- **Moving:** the progress fits in one line of text that you can paste on another device.

Each level starts with a short story, which the question mark brings back. When a design is larger than it has to be because of an earlier level, the result says which one, takes you there, and brings you back.

Practice levels come right before a level where several new things arrive at once. The player may skip them, and they do not count for a finished course.

Levels open one after another. The CPU course comes first, then six courses in any order, then the last one. Finishing a course opens its two challenges. A player who is stuck can always take the solution and earn back the credits later. Put `#all-levels` behind the address to open everything, for testing, or `#the-end` to see the end of the game without changing any progress. The rules are in `js/locks.js`.

Solving a level is enough to go on. The challenge after that is to use fewer pieces, because everything ends up on a chip of a fixed size.

## Run it

```
npm run dev     # then open http://localhost:4173
npm test        # checks the numbers behind the game (needs Node 20+)
```

There is no build step. `three.js` and the font load from a CDN, so the first load needs internet. After that, `sw.js` keeps every file, so the game also starts offline. That needs a website of its own (https, or localhost).

## Where things are

| File | What it does |
|---|---|
| `js/floor.js` | The electricity: solves the voltage on every tile, finds shorts. Pure functions, no graphics. |
| `js/puzzles.js` | Every puzzle: map, materials, what each situation asks, and all its texts |
| `js/drawing.js` | The 3D floor, battery, lamps, copper and electrons |
| `js/play.js` | Painting, undo, hints and the panel of a puzzle |
| `js/inside.js` | The see-through diode and transistor, their two levels, and the energy hill |
| `js/logic.js` | Logic blocks, levels, how signals settle, the clock, and what each block costs (`cost`, `waste`). Pure functions. |
| `js/board.js`, `js/wiring.js` | The logic board in 3D, and placing blocks and wires on it |
| `js/trace.js` | Following an order through the processor, step by step |
| `js/program.js` | The program levels: writing a program and running it. `tries` runs it several times with another number in the memory. |
| `js/bits.js` | Counting with ones and zeros |
| `js/figures.js` | The picture in every story, as SVG |
| `js/wrong.js` | Says in words what goes wrong in a situation. Pure functions. |
| `js/regs.js` | The two programs for the machine with registers, and the screen to write them |
| `js/flow.js`, `js/pipeline.js` | The rules of the pipeline, and the level where you order its work |
| `js/shape.js`, `js/shaping.js` | The rules for the shape of a modern transistor, and the levels that use them |
| `js/grid.js`, `js/powering.js` | The level where you connect every gate to the battery |
| `js/tree.js`, `js/ticking.js` | The level where the tick reaches all memory blocks at once |
| `js/wide.js`, `js/widening.js` | The level that opens ADD and BOX, and compares 4 bits with 64 |
| `js/courses.js` | The eight courses, their chapters and colors, and the order of all levels |
| `js/later.js` | The logic levels about the cache, modern chips, GPU, RAM, SSD and motherboard, with their texts |
| `js/machine.js`, `js/whole.js` | The parts, wires and stories of the whole computer, and the level that shows them |
| `js/soft.js` | The same for the software course |
| `js/deep.js` | The same for the later levels about the GPU, RAM, SSD and motherboard |
| `js/memory.js` | The same for the second half of the RAM and SSD courses |
| `js/parts.js` | The same for the second half of the motherboard, modern chips and GPU courses |
| `js/chips.js`, `js/boards.js` | The parts, wires and stories of a memory, an SSD, a motherboard, a phone chip and a graphics chip. `js/whole.js` shows them. |
| `js/machine.js`, `js/journey.js` | The map of the whole computer and its stories: daily life, switching on, and the journey of your code |
| `js/device.js`, `js/driving.js` | Programs that talk to the SSD: what happens at every tick, and the levels where you write them |
| `js/designs.js` | One working design for every logic level. The CPU overview uses it for blocks the player has not built yet. |
| `js/route.js` | Finds a path for every wire on a board, so that two wires never lie on top of each other. Pure functions. |
| `js/explore.js` | The overview of the whole CPU, with zooming down to the atoms |
| `js/work.js`, `js/core.js` | The wires between the parts of the core, the example program that runs through them, and the scene that shows it |
| `js/fab.js`, `js/making.js` | Printing a chip layer by layer, and the map with parts that can be tapped |
| `js/guide.js` | The rule box, the overview of all blocks and parts, and the page of each one with buttons to try it |
| `js/elements.js` | The full explanation of every block and drawn part, and what the page lets you try |
| `js/practice.js` | The practice levels made of blocks, and their texts. `warm` marks a practice level. |
| `js/symbols.js` | Circuit diagrams and gate symbols for the results |
| `js/main.js` | Save, parts shelf, results, the chip view's panel |
| `js/chip.js` | The chip, filled with your own drawing |
| `js/crystal.js`, `js/atoms.js` | The first level: its rules, and its scene |
| `js/stage.js`, `js/kit.js`, `js/sound.js` | Camera and touch, shared models, sounds |
| `js/finale.js`, `js/snake.js` | What a player gets at the end: the way back, the picture of the chip, and Snake. The rules of Snake are pure functions. |
| `js/locks.js` | Which levels and courses are open. Pure functions. |
| `js/credits.js` | What the player earned and spent. Pure functions. |
| `js/specs.js` | Speed, size and power of the player's processor, with the longest road through its gates. Pure functions. |
| `js/pc.js`, `js/desk.js` | The computer on the desk in 3D, its page, the opening and the start-up |
| `js/challenges.js` | The 16 optional puzzles and their texts. `most` limits the blocks, `lines` the program. |
| `js/workshop.js` | The benches for building without a task |
| `js/moving.js` | The save as one line of text, and back |
| `js/solutions.js` | A working drawing for every puzzle, shown when the player buys the solution |
| `sw.js`, `manifest.webmanifest`, `icons/` | Playing offline, and the icon on a home screen |
| `tests/` | The formulas checked by hand, and one working drawing per puzzle |
| `tools/preload.mjs` | Writes the list of files in `index.html`, so that they load all at once. Run it after adding or removing a file in `js/`. |
| `tools/solve.mjs` | Searches for drawings with fewer pieces |

## Keep it fast

A phone draws one large shape much faster than fifty small ones. `fuse` in `js/kit.js` joins the pieces of a group that have the same material, so use it for everything that does not move by itself. Shadows are drawn for every other picture, and the start screen and scenes behind a text get about 20 pictures per second.

## Add a puzzle

1. Add its map, `stock` and `cases` to `PUZZLES` in `js/puzzles.js`, and its texts to `WORDS`.
2. Add a working drawing to `js/solutions.js`, run `node tools/solve.mjs <id> 20`, and put the smallest result there and in `BEST`.
3. Run `npm test`. Draw every circuit as a closed loop, from plus back to minus.

## Add a logic level

Add it to `LEVELS` and `WORDS` in `js/logic.js`, and one working design to `js/designs.js`. If it should become a block, add it to `BLOCKS`, to `INFO` in `js/guide.js`, and to `ABOUT` and `TRY` in `js/elements.js`. A level with `tick` has a clock: each case is one tick. A level with `num` works with numbers from 0 to 15.

## How true is it?

It is a real circuit solver on a grid: resistance per square, junctions with a 0.7 V drop, and gates that switch blue on and pink off. Simplified: there is one strength of doping and no breakdown, holes move at half the speed of electrons (really about a third), a transistor is fully on or off, and any gate line needs only to touch its button. `BEST` is the smallest drawing the search found, not a proof that none is smaller.

## Privacy

The game has no accounts, no ads and no tracking. The progress stays in the browser of the player. The page loads `three.js` from jsDelivr and the font from Google Fonts, so those two services see the address of the visitor, as with any website that uses them.

## Rights

The game, its texts and its levels are © 2026 Arthur Callens, all rights reserved. You may play it for free. Please ask before you copy or change it.

The game uses [three.js](https://threejs.org) (MIT license) and the font [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License).
