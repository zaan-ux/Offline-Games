const CACHE_NAME = 'offline-games-v25';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './offlinegames.png',
  './miao.png',
  './block.png',
  './sum.png',
  './sudoku.png',
  './icon-192.png',
  './icon-512.png',
  './cat-head.png',
  './cat1.png', './cat2.png', './cat3.png', './cat4.png',
  './cat5.png', './cat6.png', './cat7.png', './cat8.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
