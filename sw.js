// Service Worker: يحفظ الموقع للعمل بدون إنترنت
const CACHE = 'sadaqa-hanaa-v3';
const FILES = [
  './',
  './index.html',
  './quran.json',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks =>
      Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;

  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(r, { ignoreSearch: true });
      const net = fetch(r)
        .then(res => {
          if (res && res.ok) {
            c.put(r, res.clone()).catch(() => {});
          }
          return res;
        })
        .catch(() => null);

      if (hit) {
        net.catch(() => {});
        return hit;
      }

      const res = await net;
      if (res) return res;
      if (r.mode === 'navigate') return (await c.match('./index.html')) || Response.error();
      return Response.error();
    })
  );
});
