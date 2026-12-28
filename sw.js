// Keeps every file that the game has used, so that it also starts without internet.
const NAME = 'made-of-sand-1', FIXED = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.gstatic\.com|fonts\.googleapis\.com)\//;
const ours = url => url.startsWith(self.registration.scope), keep = async (req, res) => { if (res && (res.ok || res.type === 'opaque')) (await caches.open(NAME)).put(req, res.clone()); return res; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('made-of-sand') && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
// The page tells which files it already loaded, because it was here before this worker.
self.addEventListener('message', e => { if (!Array.isArray(e.data)) return; e.waitUntil(Promise.all(e.data.filter(u => typeof u === 'string' && (ours(u) || FIXED.test(u))).map(async u => { if (!await caches.match(u)) try { await keep(u, await fetch(u)); } catch { /* later */ } }))); });
self.addEventListener('fetch', e => {
  const { request: r } = e; if (r.method !== 'GET' || !(ours(r.url) || FIXED.test(r.url))) return;
  // Libraries and fonts never change, so the copy comes first. The game itself is always taken fresh when there is internet.
  // no-cache asks the website if a file has changed, so that old and new files never get mixed after an update.
  if (FIXED.test(r.url)) return e.respondWith((async () => (await caches.match(r.url)) || keep(r, await fetch(r)))());
  e.respondWith((async () => { try { return await keep(r, await fetch(r, { cache: 'no-cache' })); } catch (x) { const c = await caches.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' && await caches.match(self.registration.scope, { ignoreSearch: true })); if (c) return c; throw x; } })());
});
