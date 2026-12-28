// One working drawing per puzzle, row by row: the floor, then the gate lines.
const S = (f, g) => ({ floor: f.join(''), gate: (g || f.map(r => '.'.repeat(r.length))).join('') });
const E = '.......';
export const SOLUTIONS = {
  wire: S([E, '..nnn..', '.nn.nn.', E, E]),
  wide: S([E, '.nnnnn.', '.nnnnn.', E, E]),
  diode: S([E, E, '.pn.nn.', '..nnn..', E]),
  pair: S(['...nnn.', 'ppnn...', '.n.....', '.n.....', '.nnnnp.']),
  bridge: S([E, 'pppnppp', '.nnpnn.', '...p...', E]),
  tap: S([E, '.nnnnn.', E, E, E], [E, '...g...', '...g...', '...g...', E]),
  both: S([E, '.nnnnn.', E, E, E], [E, '..g.g..', '..g.g..', '..g.g..', E]),
  either: S([E, '..nnn..', '.nn.nn.', '..nnn..', E], [E, '...g...', E, '...g...', E]),
  rest: S([E, '.ppppp.', E, E, E], [E, '...g...', '...g...', '...g...', E]),
  twins: S(['...nnn.', '...n...', '.ppn...', '..ppnnn', E], [E, E, '...g...', '...g...', E]),
  join: S([E, E, '.nnmpp.', E, E], [E, E, E, E, E]),
  butnot: S([E, '.nnmpp.', E, E, E], [E, '..g.g..', '..g.g..', '..g.g..', E]),
  level: S(['.mmmmmm', '......m', E, E, E]),
  not: S([E, '...pm..', '...nmm.', '...n...', E], [E, '...g...', '.ggg...', E, E]),
  half1: S([E, '.ppmpp.', '...m...', '...mmm.', '.....m.', '.....m.'], [E, '..g.g..', E, E, E, E]),
  nand: S([E, '.ppmpp.', '...m...', '...mmm.', '.....m.', '.nnnnm.'], [E, '..g.g..', '..g.g..', '..g.g..', '..g.g..', '..g.g..']),
  tight: S(['.....', '.pm..', '.nmnp', 'mm.mm', '.....'], ['.....', '.g.g.', '.g.gg', '.....', '.....']),
  nor: S([E, '.mp....', '..mmm..', '..n.pm.', '..n..m.', 'mmmmnmm', E], [E, '..g.g..', '..g.g..', '..g.g..', '....g..', '....g..', E]),
  cross: S([E, '..nnmnn', '.mm....', '..nmnn.', '.....n.'], [E, '..g.g..', '....g..', '....g..', E]),
  bus: S(['.nnnnnn', '......n', '.nnnnnn', '.m.....', '.mmmmm.', '..n.n..', '..mm...'.replace('mm.', 'm.m')], [E, E, E, E, E, '.gg.gg.', E]),
  letgo: S([E, '.mnn...', '..pmn..', '..m.m..', '..m.m..', '.mm.mm.'], [E, '..g.g..', '..g.g..', E, E, E]),
  plug: S([E, '....nn.', '.mnnm..', '.m..p..', '....mm.', '.....m.'], [E, '..g.g..', '..g.g..', '....g..', E, E]),
  differ: S([E, '..pmnm.', '.mm.pm.', '..nmm..', E], [E, '..g.g..', '..g.g..', '..g....', E]),
  string: S(['.nnnnnn', '......n', 'nnnnnnn', E, 'n......', 'n......', 'n......', E], [E, E, E, E, 'ggg....', E, 'ggg....', E]),
};
