// Which levels are open. Pure functions: no DOM, no three.js.
// A course opens one level at a time. The first course opens the others, and those open the last one.
// A level that was solved once always stays open, also in a save from before there was an order.
// courses: the list in courses.js. The challenges are the course with extra, with one chapter for every other course.
const levels = c => c.chapters.flatMap(h => h.levels), main = courses => courses.filter(c => !c.extra);
export const full = (courses, c, save) => (c !== courses[0] || !!save.atoms) && levels(c).every(z => save.done[z.id]);
// The courses that have to be finished before this one opens. An empty list means that it is open.
export function missing(courses, c, save) {
  const all = main(courses), i = all.indexOf(c); if (i <= 0 || levels(c).some(z => save.done[z.id])) return [];
  return (i === all.length - 1 ? all.slice(0, -1) : [all[0]]).filter(x => !full(courses, x, save));
}
export function isOpen(courses, z, save) {
  if (save.done[z.id]) return true; const c = z.course;
  if (c.extra) return full(courses, main(courses)[c.chapters.indexOf(z.chapter)], save);
  return !missing(courses, c, save).length && (c !== courses[0] || !!save.atoms) && levels(c).find(x => !save.done[x.id]) === z;
}
// What has to happen before a closed level opens: { level }, { course } or { atoms }.
export function first(courses, z, save) {
  const c = z.course; if (c.extra) return { course: main(courses)[c.chapters.indexOf(z.chapter)] };
  const gone = missing(courses, c, save); if (gone.length) return { course: gone[0], more: gone.length - 1 };
  return c === courses[0] && !save.atoms ? { atoms: true } : { level: levels(c).find(x => !save.done[x.id]) };
}
