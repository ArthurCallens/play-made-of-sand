// Credits: what a player has earned and spent. Pure functions: no DOM, no three.js.
// Both are worked out from the save, so nothing can be paid twice, and older saves get their credits too.
export const START = 20, PRICE = { 1: 15, 2: 30, 3: 75 }, PAY = { done: 10, best: 5, course: 50, extra: 30 };
// Help that was bought before the prices went up is saved as 1, and keeps its old price.
const OLD = { 1: 5, 2: 10, 3: 30 };
// help: what was bought for a level, and what it cost. 1 and 2 are the hints, 3 is the solution. was: what the level had earned when the solution was bought.
const none = {};
export const has = (save, id, k) => !!(save.help?.[id] || none)[k];
// level: { id, extra }. state: 0 not done, 1 done, 2 done with the best answer I know.
export function pay(level, state, save) {
  const h = save.help?.[level.id], s = h?.[3] ? Math.min(state, h.was || 0) : state;
  return (s ? (level.extra ? PAY.extra : PAY.done) : 0) + (s === 2 ? PAY.best : 0);
}
export const spent = save => Object.values(save.help || {}).reduce((n, h) => n + [1, 2, 3].reduce((m, k) => m + (h[k] === 1 ? OLD[k] : h[k] || 0), 0), 0);
// levels: [{ id, extra, state }], courses: how many courses are finished.
export const earned = (levels, courses, save) => START + levels.reduce((n, l) => n + pay(l, l.state, save), 0) + courses * PAY.course;
export const balance = (levels, courses, save) => earned(levels, courses, save) - spent(save);
export function buy(save, id, k, state = 0) { const h = (save.help ||= {})[id] ||= {}; if (k === 3) h.was = state; h[k] ||= PRICE[k]; }
// In a program level, the second hint is the whole program.
export const tells = level => /^Line 0:/.test(level.words?.hints?.[1] || '');
