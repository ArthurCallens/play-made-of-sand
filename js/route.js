// Where the wires of a board run. Pure functions: no DOM, no three.js.
//
// Everything that comes from one pin is one net, and it is drawn as one tree with branches. Between the columns
// of blocks there are upright channels, and between the rows there are lanes. Every net gets a track of its own
// in each channel and lane, so two nets may cross, but they never lie on top of each other.

// g: { channels: [[x0, x1], ...], lanes: [[z0, z1], ...] }. nets: [{ from: {x, z}, to: [{x, z}, ...] }].
// Returns for every net { segs: [[x0, z0, x1, z1], ...], dots: [[x, z], ...], paths: [the way to each target] }.
export function routes(nets, g) {
  const channelOf = (x, src) => { let best = 0, far = Infinity; g.channels.forEach(([a, b], i) => { const d = src ? Math.abs(a - x) : Math.abs(b - x); if (d < far) { far = d; best = i; } }); return best; };
  const load = g.lanes.map(() => []); // what already runs through each lane, as [from channel, to channel]
  const plan = nets.map(n => {
    const c0 = channelOf(n.from.x, true), ends = n.to.map(t => ({ ...t, c: channelOf(t.x, false) })), away = ends.filter(e => e.c !== c0); let lane = null;
    if (away.length) {
      const lo = Math.min(c0, ...away.map(e => e.c)), hi = Math.max(c0, ...away.map(e => e.c)); let least = Infinity;
      g.lanes.forEach(([a, b], i) => { const z = (a + b) / 2, busy = load[i].filter(([p, q]) => p < hi && q > lo).length, long = Math.abs(z - n.from.z) + away.reduce((s, e) => s + Math.abs(z - e.z), 0) + busy * 0.55 + (i === 0 || i === g.lanes.length - 1 ? 0.5 : 0); if (long < least) { least = long; lane = i; } });
      load[lane].push([lo, hi]);
    }
    return { c0, ends, lane };
  });
  // Heights of the lanes first: nets that share a lane get parallel tracks.
  const laneZ = nets.map(() => 0);
  g.lanes.forEach(([a, b], i) => { const l = nets.map((_, k) => k).filter(k => plan[k].lane === i).sort((p, q) => nets[p].from.z - nets[q].from.z || nets[p].from.x - nets[q].from.x); l.forEach((k, j) => { laneZ[k] = a + (b - a) * (j + 1) / (l.length + 1); }); });
  // In every channel, one upright piece per net. Its stubs leave to the left or to the right.
  const trackX = nets.map(() => ({}));
  g.channels.forEach(([a, b], c) => {
    const items = nets.map((n, k) => {
      const p = plan[k], left = [], right = []; if (p.c0 === c) left.push(n.from.z); for (const e of p.ends) if (e.c === c) right.push(e.z);
      if (!left.length && !right.length) return null; const through = p.lane !== null && (p.c0 === c || p.ends.some(e => e.c === c && e.c !== p.c0));
      if (through) { const cs = [p.c0, ...p.ends.filter(e => e.c !== p.c0).map(e => e.c)]; if (cs.some(x => x < c)) left.push(laneZ[k]); if (cs.some(x => x > c)) right.push(laneZ[k]); }
      const zs = [...left, ...right]; return { k, left, right, lo: Math.min(...zs), hi: Math.max(...zs) };
    }).filter(Boolean);
    // The price of putting p left of q: two stubs on one line are very bad, and a crossing is a little bad.
    const price = (p, q) => { let s = 0; for (const z of p.right) { if (z > q.lo - 0.01 && z < q.hi + 0.01) s += 1; if (q.left.some(y => Math.abs(y - z) < 0.09)) s += 100; } for (const z of q.left) if (z > p.lo - 0.01 && z < p.hi + 0.01) s += 1; return s; };
    let moved = true; for (let turn = 0; moved && turn < 60; turn++) { moved = false; for (let i = 0; i + 1 < items.length; i++) if (price(items[i + 1], items[i]) < price(items[i], items[i + 1])) { [items[i], items[i + 1]] = [items[i + 1], items[i]]; moved = true; } }
    // Swapping neighbors can miss something, so also try to take one out and put it back in the best place.
    const total = l => { let s = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) s += price(l[i], l[j]); return s; };
    let best = total(items); for (let turn = 0; turn < 4; turn++) for (let i = 0; i < items.length; i++) for (let j = 0; j < items.length; j++) { const l = [...items], [x] = l.splice(i, 1); l.splice(j, 0, x); const s = total(l); if (s < best) { best = s; items.splice(0, items.length, ...l); } }
    items.forEach((it, j) => { trackX[it.k][c] = a + (b - a) * (j + 1) / (items.length + 1); });
  });
  return nets.map((n, k) => {
    const p = plan[k], x0 = trackX[k][p.c0], z = laneZ[k], segs = [], up = {}, across = [];
    const paths = p.ends.map(e => { const x = trackX[k][e.c]; return e.c === p.c0 ? [[n.from.x, n.from.z], [x0, n.from.z], [x0, e.z], [e.x, e.z]] : [[n.from.x, n.from.z], [x0, n.from.z], [x0, z], [x, z], [x, e.z], [e.x, e.z]]; });
    if (p.ends.length) segs.push([n.from.x, n.from.z, x0, n.from.z]);
    for (const e of p.ends) { const c = e.c; (up[p.c0] ||= [n.from.z]).push(c === p.c0 ? e.z : z); if (c !== p.c0) { (up[c] ||= [z]).push(e.z); across.push(x0, trackX[k][c]); } segs.push([trackX[k][c], e.z, e.x, e.z]); }
    for (const c in up) { const a = Math.min(...up[c]), b = Math.max(...up[c]); if (b - a > 1e-6) segs.push([trackX[k][c], a, trackX[k][c], b]); }
    if (across.length) segs.push([Math.min(...across), z, Math.max(...across), z]);
    // A dot where three or more pieces come together, as in every circuit diagram.
    const count = new Map(), key = (x, y) => `${x.toFixed(3)},${y.toFixed(3)}`, points = segs.flatMap(([a, b, c, d]) => [[a, b], [c, d]]);
    for (const [x, y] of points) { let ways = 0; for (const [a, b, c, d] of segs) { const on = Math.abs(b - d) < 1e-6 ? Math.abs(y - b) < 1e-6 && x > Math.min(a, c) - 1e-6 && x < Math.max(a, c) + 1e-6 : Math.abs(x - a) < 1e-6 && y > Math.min(b, d) - 1e-6 && y < Math.max(b, d) + 1e-6; if (!on) continue; const end = (Math.abs(x - a) < 1e-6 && Math.abs(y - b) < 1e-6) || (Math.abs(x - c) < 1e-6 && Math.abs(y - d) < 1e-6); ways += end ? 1 : 2; } if (ways > 2) count.set(key(x, y), [x, y]); }
    return { segs, dots: [...count.values()], paths };
  });
}

// How often two different nets share a piece of the same line. It should be zero.
export function overlaps(list, gap = 0.03) {
  let n = 0; const flat = list.flatMap((r, k) => r.segs.map(s => ({ k, s, h: Math.abs(s[1] - s[3]) < 1e-6 })));
  flat.forEach((a, i) => flat.slice(i + 1).forEach(b => { if (a.k === b.k || a.h !== b.h) return; const [p, q] = a.h ? [1, 0] : [0, 1]; if (Math.abs(a.s[p] - b.s[p]) > gap) return; const lo = Math.max(Math.min(a.s[q], a.s[q + 2]), Math.min(b.s[q], b.s[q + 2])), hi = Math.min(Math.max(a.s[q], a.s[q + 2]), Math.max(b.s[q], b.s[q + 2])); if (hi - lo > 0.03) n++; }));
  return n;
}

// The board: three columns and four rows of blocks, with buttons on the left and lamps on the right.
export const DX = 2.55, DZ = 1.9, EDGE = 4.85, CW = 1.5, CH = 1.36, PIN = CW / 2 + 0.1;
export const spread = (n, gap) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
export const BOARD = { channels: [[-EDGE + 0.72, -DX - PIN - 0.1], [-DX + PIN + 0.1, -PIN - 0.1], [PIN + 0.1, DX - PIN - 0.1], [DX + PIN + 0.1, EDGE - 0.6]], lanes: [-2, -1, 0, 1, 2].map(r => (r === -2 ? [-4.06, -3.66] : r === 2 ? [3.66, 4.06] : [r * DZ - 0.23, r * DZ + 0.23])) };
// Where every pin of a design is. sizes(block) gives [inputs, outputs].
export function pinPlaces(lv, d, sizes) {
  const at = {}, ins = spread(lv.in.length, Math.min(2.4, 6.4 / Math.max(1, lv.in.length - 1))), outs = spread(lv.out.length, lv.out.length > 3 ? 2.05 : 2.5); lv.in.forEach((k, i) => { at[k] = { x: -EDGE + 0.62, z: ins[i], src: true }; }); lv.out.forEach((k, i) => { at[k] = { x: EDGE - 0.5, z: outs[i], src: false }; });
  d.chips.forEach((b, c) => { if (!b) return; const x = (c % 3 - 1) * DX, z = (((c / 3) | 0) - 1.5) * DZ, [ni, no] = sizes(b), gap = n => (n > 3 ? 0.36 : n > 2 ? 0.44 : 0.64); spread(ni, gap(ni)).forEach((q, i) => { at[`${c}.${i}`] = { x: x - PIN, z: z + q, src: false }; }); spread(no, gap(no)).forEach((q, i) => { at[`${c}:${i}`] = { x: x + PIN, z: z + q, src: true }; }); });
  return at;
}
export function wiring(lv, d, sizes) {
  const at = pinPlaces(lv, d, sizes), by = {}; for (const [to, from] of Object.entries(d.wires)) if (at[to] && at[from]) (by[from] ||= []).push(to);
  const names = Object.keys(by); return routes(names.map(n => ({ from: at[n], to: by[n].map(t => at[t]) })), BOARD).map((r, i) => ({ ...r, from: names[i], to: by[names[i]] }));
}
