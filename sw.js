// Miniblox service worker: keeps the game playable offline after the first visit.
const CACHE = 'miniblox-c6239547';
const SHELL = ['./', 'index.html', 'three.min.js', 'peerjs.min.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('miniblox-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !font) return;   // signaling and peer traffic go straight to the network
  if (e.request.mode === 'navigate') {                  // the page itself: fresh when online, cached when not
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(async r => {
      if (!r.ok) return (await caches.match('index.html')) || r;
      try { const cache = await caches.open(CACHE); await cache.put('index.html', r.clone()); } catch (_) {}
      return r;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })));
});
