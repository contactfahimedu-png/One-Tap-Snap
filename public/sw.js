// Network-first so updates always show; falls back to cache when offline.
const C = 'snapstyle-v5';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  // Only this site and the Google Fonts files. Google sign-in, Firebase and Gemini requests are never touched.
  const u = new URL(r.url);
  if (r.method !== 'GET' || !(u.origin === self.location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(fetch(r).then(res => { const copy = res.clone(); caches.open(C).then(c => c.put(r, copy)).catch(() => {}); return res; }).catch(() => caches.match(r)));
});
