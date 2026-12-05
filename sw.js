/* sw.js - RECOMMENDED FINAL
   WHAT IT IS: service worker for Quranix. Offline cache for app files, fonts and icons.
   LOADED BY: index.html / js/app-core.js
   BASED ON: your sw.js (v2.0.109) structure + v2.0.119 version from sw_2aa6e4.js
*/

const CACHE = 'quranix-v2.0.205';
const FULL_SURAH_AUDIO_CACHE = 'quranix-full-surah-audio-v2';
const CACHE_PREFIX = 'quranix-';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './themes.json',
  './css/fonts-themes.css',
  './fonts/TiroBangla-Regular-bn.woff2',
  './fonts/TiroBangla-Italic-bn.woff2',
  './css/base.css',
  './css/txt-audio.css',
  './css/tools.css',
  './css/settings.css',
  './css/qx-picker.css',
  './quran-data.js', // keep for backward compat
  './data/topics.js',
  './data/dictionary.js',
  './data/district.js',
  './data/district-images.js',
  './js/quran-core.js',
  './js/quran-cards.js',
  './js/quran-pages.js',
  './data/hadith.js',
  './js/app-core.js',
  './js/app-settings.js',
  './js/app-features.js',
  './js/qx-picker.js',
  './audio/surah-audio-manifest.json'
];

const OPTIONAL_ASSETS = [
  './fonts/material-symbols-rounded.woff2',
  './fonts/islamic-icons.ttf',
  './fonts/hind-siliguri-300.woff',
  './fonts/hind-siliguri-400.woff',
  './fonts/hind-siliguri-500.woff',
  './fonts/hind-siliguri-600.woff',
  './fonts/hind-siliguri-700.woff',
  './fonts/noto-naskh-arabic.woff',
  './fonts/amiri-quran.woff2',
  './fonts/scheherazade-new.ttf',
  './fonts/noto-serif-bengali-400.woff2',
  './fonts/noto-serif-bengali-700.woff2',
  './fonts/kalpurush.woff2',
  './icons/icon-32x32.png',
  './icons/icon-48x48.png',
  './icons/icon-180x180.png',
  './icons/icon-maskable-192x192.png',
  './icons/icon-maskable-512x512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.ico',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png'
];

async function cleanOldCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(key =>
        key.startsWith(CACHE_PREFIX) &&
        key !== CACHE &&
        key !== FULL_SURAH_AUDIO_CACHE
      )
      .map(key => caches.delete(key))
  );
}

async function cacheAsset(url) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(new Request(url, { cache: 'no-store' }));
    if (response && response.ok) {
      await cache.put(url, response.clone());
      return true;
    }
  } catch (error) {}
  return false;
}

async function syncAssets() {
  for (let i = 0; i < CORE_ASSETS.length; i += 4) {
    const batch = CORE_ASSETS.slice(i, i + 4);
    const results = await Promise.all(batch.map(cacheAsset));
    const failed = batch.filter((url, index) => !results[index]);
    if (failed.length) {
      throw new Error('Core asset sync failed: ' + failed.join(', '));
    }
  }

  for (let i = 0; i < OPTIONAL_ASSETS.length; i += 4) {
    await Promise.all(OPTIONAL_ASSETS.slice(i, i + 4).map(cacheAsset));
  }
}

async function installAsset(cache, url, required) {
  try {
    const response = await fetch(new Request(url, { cache: 'reload' }));
    if (!response || !response.ok) {
      throw new Error('HTTP ' + (response ? response.status : 'no response') + ' for ' + url);
    }
    await cache.put(url, response);
    return true;
  } catch (error) {
    if (required) throw error;
    return false;
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      for (let i = 0; i < CORE_ASSETS.length; i += 4) {
        await Promise.all(
          CORE_ASSETS.slice(i, i + 4).map(url => installAsset(cache, url, true))
        );
      }
      for (let i = 0; i < OPTIONAL_ASSETS.length; i += 4) {
        await Promise.all(
          OPTIONAL_ASSETS.slice(i, i + 4).map(url => installAsset(cache, url, false))
        );
      }
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    cleanOldCaches().then(() => self.clients.claim())
  );
});

function isCodeRequest(request, url) {
  return request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    /\.(html|js|css|json)$/.test(url.pathname);
}

function cacheFirstWithBackgroundUpdate(request, cacheRequest, event) {
  const refresh = (async () => {
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(cacheRequest, response.clone());
      }
      return response;
    } catch (error) {
      return null;
    }
  })();

  // waitUntil must be called while the fetch event is still active,
  // before any asynchronous work yields control.
  event.waitUntil(refresh);

  return (async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(cacheRequest);
    if (cached) return cached;

    const networkResponse = await refresh;
    if (networkResponse) return networkResponse;

    return new Response('Offline', {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  })();
}

async function cacheFirst(request, cacheRequest) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(cacheRequest);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(cacheRequest, response.clone());
    }
    return response;
  } catch (error) {
    return new Response('Offline', { status: 503, statusText: 'Service Unavailable', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'QX_HARD_REFRESH') {
    const reply = event.ports && event.ports[0];
    event.waitUntil((async () => {
      try {
        await syncAssets();
        if (reply) reply.postMessage({ ok:true });
      } catch (error) {
        console.warn('[Quranix SW] Hard refresh sync incomplete', error);
        if (reply) reply.postMessage({ ok:false });
      }
    })());
    return;
  }
  if (event.data && event.data.type === 'QX_SYNC_ASSETS') {
    event.waitUntil(syncAssets().catch(error => {
      console.warn('[Quranix SW] Asset sync incomplete', error);
    }));
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(mp3|m4a|ogg|wav|aac)$/i.test(url.pathname)) return;
  const ignoreSearch = url.pathname.includes('/api/') || url.pathname.includes('quran-data');
  const cacheRequest = ignoreSearch ? new Request(url.origin + url.pathname) : request;
  if (isCodeRequest(request, url)) {
    event.respondWith(cacheFirstWithBackgroundUpdate(request, cacheRequest, event));
  } else {
    event.respondWith(cacheFirst(request, cacheRequest));
  }
});
