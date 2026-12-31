// Network first, so updates show at once. The saved copy is used when there is no connection.
const C = 'himma-7', F = ['./', 'app.css', 'app.js', 'engine.js', 'data.js', 'foods.js', 'foodlog.js', 'radio.js', 'coach.js', 'figure.js', 'acts.js', 'parts.js', 'heat.js', 'prayer.js', 'cities.js', 'words.js', 'lang.js', 'ar.js', 'amiri-quran.woff2', 'readex-ar.woff2', 'lexend.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('himma-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))));
});
