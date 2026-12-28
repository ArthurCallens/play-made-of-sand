// The rules of the first level: atoms in a crystal. Pure functions.

export const COLS = 7, ROWS = 5;
// Places where the crystal is missing an atom, as [column, row].
export const FLAWS = {
  // Picked so that the tidy grid of atoms fails and only one arrangement is best.
  n: [[1, 0], [2, 0], [6, 0], [0, 4], [4, 4], [5, 4]],
  p: [[5, 0], [3, 2], [4, 2], [6, 2], [2, 3], [5, 4]],
};

export const cellId = (c, r) => r * COLS + c;
export const isFlaw = (kind, id) => FLAWS[kind].some(([c, r]) => cellId(c, r) === id);

export function neighbours(id) {
  const c = id % COLS, r = (id / COLS) | 0, out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const x = c + dc, y = r + dr;
    if (x >= 0 && x < COLS && y >= 0 && y < ROWS) out.push(cellId(x, y));
  }
  return out;
}

// The most guests that fit without touching, found row by row.
function mostGuests(kind) {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const ok = [];
    for (let m = 0; m < 1 << COLS; m++) {
      if (m & (m << 1)) continue;
      let good = true;
      for (let c = 0; c < COLS; c++) if (m >> c & 1 && isFlaw(kind, cellId(c, r))) good = false;
      if (good) ok.push(m);
    }
    rows.push(ok);
  }
  const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
  let best = new Map([[0, 0]]);
  for (const ok of rows) {
    const next = new Map();
    for (const m of ok) for (const [p, n] of best) {
      if (m & p || m & (p << 1) || m & (p >> 1)) continue;
      next.set(m, Math.max(next.get(m) ?? 0, n + bits(m)));
    }
    best = next;
  }
  return Math.max(...best.values());
}
export const BEST = { n: mostGuests('n'), p: mostGuests('p') };

export function crystal(kind, guests) {
  const set = new Set(guests);
  const clumped = guests.filter(id => neighbours(id).some(n => set.has(n)));
  const active = guests.length - clumped.length;
  return { kind, guests, clumped, active, best: BEST[kind], q: active / BEST[kind] };
}

// How many atoms you need before you can go on.
export const NEED = { n: 8, p: 8 };
