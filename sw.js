// Miniblox service worker: keeps the game playable offline after the first visit.
const CACHE = 'miniblox-ilha-1';
const SHELL = ['./', 'index.html', 'conquista/index.html', 'conquista/style.css', 'conquista/rules.js', 'conquista/island.js', 'conquista/room.js', 'conquista/play.js', 'three.min.js', 'peerjs.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('miniblox-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;   // signaling and peer traffic go straight to the network
  if (e.request.mode === 'navigate') {
    // Do not cache invitation parameters or replace the original game with the arena.
    const base = new URL(self.registration.scope).pathname;
    const route = u.pathname.slice(base.length);
    const file = /^(?:index\.html)?$/.test(route) ? 'index.html'
      : /^conquista(?:\/(?:index\.html)?)?$/.test(route) ? 'conquista/index.html' : null;
    if (!file || !u.pathname.startsWith(base)) return;
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const r = await fetch(e.request, {cache: 'no-cache'});
        if (!r.ok) return (await cache.match(file)) || r;
        try { await cache.put(file, r.clone()); } catch (_) {}
        return r;
      } catch (_) { return (await cache.match(file)) || Response.error(); }
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })));
});
