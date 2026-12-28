// Says in words what goes wrong in one situation. Pure functions: no DOM, no three.js.
const and = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
const press = (k, v) => `${k} is ${v ? 'pressed' : 'released'}`;
// Two or more buttons in the same state are said in one go.
const state = (keys, now) => (keys.length > 1 && keys.every(k => now[k] === now[keys[0]]) ? `${and(keys)} are ${keys.length === 2 ? 'both' : 'all'} ${now[keys[0]] ? 'pressed' : 'released'}` : and(keys.map(k => press(k, now[k]))));

// A drawing: which lamp does the wrong thing, and what the current does there.
export function wrongDrawing(z, result, i) {
  const { wrong } = result.cases[i], { now } = z.cases[i]; if (!wrong) return '';
  const l = z.lamps.find(x => x.id === wrong.lamp), upper = l.id === 'L', bit = l.a === 'Q' || l.b === 'Q';
  const name = l.phone ? 'the phone' : l.fan ? 'the fan' : bit ? `lamp ${upper ? 1 : 0}` : z.lamps.length > 1 ? `the ${upper ? 'upper' : 'lower'} lamp` : 'the lamp', does = l.phone ? 'charge' : l.fan ? 'turn' : 'shine';
  const when = 'flip' in now ? (now.flip ? 'When the battery is turned around' : 'When plus is on the left') : 'A' in now ? `When ${state(['A', 'B'].filter(k => k in now), now)}` : '', I = wrong.want ? wrong.I * wrong.want : Math.abs(wrong.I);
  const said = `${name} must ${wrong.want ? does : l.fan ? 'stand still' : 'stay dark'}`, start = when ? `${when}, ${said}.` : `${said[0].toUpperCase()}${said.slice(1)}.`;
  const why = !wrong.want ? 'But there is still a road that brings current to it. Find that road and close it.' : I < -z.need * 0.1 ? 'But the current goes through it in the wrong direction.' : I < z.need * 0.1 ? 'But no current gets there. Follow the path and look where it stops.' : 'Some current gets there, but not enough. Make its path shorter or wider.';
  return `<b>${start}</b> ${why}`;
}

// A board with blocks: what the answer should be, and what it is.
export function wrongBoard(lv, result, i) {
  const c = lv.cases[i], r = result.cases[i]; if (r.ok) return ''; const bad = lv.out.filter(o => r.out[o] !== c.want[o]); if (!bad.length) return '';
  const set = !lv.num ? state(lv.in, c.now) : and(lv.in.map(k => (lv.num && !lv.bits?.includes(k) ? `${k} is ${c.now[k]}` : press(k, c.now[k])))), time = lv.tick ? `tick ${i + 1}` : lv.steps ? `step ${i + 1}` : '';
  const when = lv.id === 'risc' ? `When the machine does ${c.text},` : lv.program ? `After ${time}, which is ${c.text},` : !lv.in.length ? `After ${time},` : time ? `At ${time}, ${set}. Then` : `When ${set},`, o = bad[0];
  const must = lv.num ? `${lv.out.length > 1 ? `screen ${o}` : 'the screen'} must show ${c.want[o]}, but it shows ${r.out[o]}.` : `${lv.out.length > 1 ? `lamp ${o}` : 'the lamp'} must be ${c.want[o] ? 'on, but it is off' : 'off, but it is on'}.`;
  return `<b>${when} ${must}</b> ${lv.num ? 'Look at the numbers next to the blocks, and find the first one that is wrong.' : c.want[o] ? 'The bright wires carry a 1. Look where the 1 gets lost.' : 'The bright wires carry a 1. Follow the wire back to see where this 1 comes from.'}`;
}
