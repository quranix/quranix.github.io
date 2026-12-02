// QURANIX SERVICE WORKER - CACHE VERSION BASED ON HTML VERSION v2.0.118
const CACHE = 'quranix-v118';
const ASSETS = [
  './',
  './index.html',
  './js/quran.js',
  './js/apps.js',
  './css/style.css',
  './data/quran-data.js',
  './data/topics.js',
  './data/dictionary.js',
  './data/district.js',
  './data/hadith.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(()=> self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(()=> self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      // cache new assets dynamically
      return res;
    }))
  );
});
