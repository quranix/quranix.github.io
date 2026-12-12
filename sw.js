/* sw.js - RECOMMENDED FINAL
   WHAT IT IS: service worker for Quranix. Offline cache for app files, fonts and icons.
   LOADED BY: js/apps.js (navigator.serviceWorker.register)
*/

const CACHE = 'quranix-v2.0.299';
const FULL_SURAH_AUDIO_CACHE = 'quranix-full-surah-audio-v1';
const CACHE_PREFIX = 'quranix-';

// এগুলো প্রথমবার প্রয়োজন হলে cache হবে; পরের SW আপডেটে আগে থেকে cache থাকলেই যাচাই হবে।
const LAZY_ASSETS = [
  './data/mushaf-indopak-15.json',
  './data/mushaf-meta.json',
  './images/mushaf-madina-plain.svg',
  './images/mushaf-madina-rosette.svg',
  './images/mushaf-indopak-plain.svg.gz',
  './images/mushaf-indopak-star.svg.gz',
  './fonts/digitalkhatt-indopak-vf.woff2',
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
  './icons/icon-512x512.png',
  './js/doqx.js'
];

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './themes.json',
  './css/settings.css',
  './css/features.css',
  './fonts/TiroBangla-Regular-bn.woff2',
  './fonts/TiroBangla-Italic-bn.woff2',
  './quran-data.js',
  './fonts/noorehuda.ttf',
  './images/mushaf-ayaframe.svg',
  './images/madani-border-gold.png',
  './images/indopak-border-color.png',
  './data/topics-dictionary.js',
  './data/district.js',
  './data/tafsir-groups.js',
  './js/quran.js',
  './js/download-manager.js',
  './data/hadith.js',
  './js/core.js',
  './js/apps.js',
  './js/mushaf.js',
  './audio/surah-audio-manifest.json'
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
  return refreshCachedAsset(cache, url, true, cache);
}

/* পুরোনো Cache API কপির validator দিয়ে সার্ভার যাচাই করে।
   304 হলে আগের কপি অক্ষত থাকে; 200 হলে নতুন কপি সংরক্ষণ হয়। */
async function refreshCachedAsset(cache, url, required, previousCache) {
  let previous = null;
  try {
    if (previousCache) previous = await previousCache.match(url);
    if (!previous) previous = await cache.match(url);
    if (previous && previousCache && previousCache !== cache) {
      await cache.put(url, previous.clone());
    }
  } catch (error) {}

  const headers = new Headers();
  if (previous) {
    const etag = previous.headers.get('ETag');
    const modified = previous.headers.get('Last-Modified');
    if (etag) headers.set('If-None-Match', etag);
    if (modified) headers.set('If-Modified-Since', modified);
  }

  try {
    const response = await fetch(new Request(url, {
      cache: 'no-store',
      headers: headers
    }));
    if (response && response.status === 304) return !!previous;
    if (response && response.ok) {
      await cache.put(url, response.clone());
      return true;
    }
  } catch (error) {}

  return !!previous || !required;
}

async function syncCachedLazyAssets(cache, previousCache) {
  if (!previousCache) return;
  for (let i = 0; i < LAZY_ASSETS.length; i += 4) {
    const batch = LAZY_ASSETS.slice(i, i + 4);
    const existing = await Promise.all(batch.map(url => previousCache.match(url)));
    const cachedUrls = batch.filter((url, index) => !!existing[index]);
    if (cachedUrls.length) {
      await Promise.all(cachedUrls.map(url => installAsset(cache, url, false, previousCache)));
    }
  }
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

async function installAsset(cache, url, required, previousCache) {
  const ok = await refreshCachedAsset(cache, url, required, previousCache);
  if (!ok && required) throw new Error('Core asset sync failed: ' + url);
  return ok;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const oldCacheName = (await caches.keys()).find(name =>
      name.startsWith(CACHE_PREFIX) &&
      name !== CACHE &&
      name !== FULL_SURAH_AUDIO_CACHE
    );
    const previousCache = oldCacheName ? await caches.open(oldCacheName) : null;
    try {
      for (let i = 0; i < CORE_ASSETS.length; i += 4) {
        await Promise.all(
          CORE_ASSETS.slice(i, i + 4).map(url => installAsset(cache, url, true, previousCache))
        );
      }
      await syncCachedLazyAssets(cache, previousCache);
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

/* নোটিফিকেশনে ক্লিক করলে data.url-এর পেজ খোলে (যেমন ./?action=prayer)।
   অ্যাপের উইন্ডো খোলা থাকলে সেটিই ফোকাস করে ওই পেজে নেয়, না থাকলে নতুন উইন্ডো খোলে।
   শুধু এই সাইটের স্কোপের ভেতরের URL গ্রহণ করে; অন্য কিছু হলে অ্যাপের হোমে নেয়। */
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data || {};
  const scope = self.registration.scope;
  let target = scope;
  try {
    const wanted = new URL(data.url || './', scope).href;
    if (wanted.startsWith(scope)) target = wanted;
  } catch (error) {}

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (!client.url.startsWith(scope)) continue;
      let active = client;
      try { active = (await client.navigate(target)) || client; } catch (error) {}
      try { return await active.focus(); } catch (error) { return; }
    }
    return self.clients.openWindow(target);
  })());
});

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
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(mp3|m4a|ogg|wav|aac)$/i.test(url.pathname)) return;
  // Madinah Mushaf is stored only after the user's explicit Download Manager action.
  if (/\/data\/mushaf-madina-15\.json$|\/fonts\/digitalkhatt-new-madina-vf\.woff2$/i.test(url.pathname)) return;
  // নেভিগেশনে ?action=... (শর্টকাট) ও ?share_*=... (শেয়ার) থাকলেও অফলাইনে ক্যাশ থেকে পেজ খুলতে query বাদ দিয়ে মেলানো হয়।
  const ignoreSearch = request.mode === 'navigate' || url.pathname.includes('/api/') || url.pathname.includes('quran-data');
  const cacheRequest = ignoreSearch ? new Request(url.origin + url.pathname) : request;
  if (isCodeRequest(request, url)) {
    event.respondWith(cacheFirst(request, cacheRequest));
  } else {
    event.respondWith(cacheFirst(request, cacheRequest));
  }
});

/*
 * MATERIAL SYMBOLS — ICON REFERENCE
 *
 * ব্যবহৃত (বর্তমান অ্যাপের HTML/JS-এ পাওয়া গেছে):
 * add, article, bedtime, calendar_month, center_focus_strong,
 * chevron_left, chevron_right, close, dashboard_2_edit, download,
 * explore, folder_open, format_list_bulleted, fullscreen_exit,
 * headphones, home, keyboard_arrow_down, menu_book, pause,
 * play_arrow, refresh, remove, repeat, repeat_one, search,
 * settings, share, skip_next, skip_previous, smartphone,
 * text_fields, tune, volume_up, volunteer_activism
 *
 * অব্যবহৃত / ভবিষ্যৎ ব্যবহারের জন্য:
 * dictionary, help_center, brightness_6, progress_activity,
 * touch_app, pan_tool_alt
 *
 * নোট:
 * - এটি শুধু রেফারেন্স; কোনো আইকন লোড বা সক্রিয় করে না।
 * - Islamic Icons (islamic-icons.ttf) আলাদা আইকন ফন্ট;
 *   তার data-i কোডগুলো Material Symbols নয়।
 * - কোনো আইকন ব্যবহারে যুক্ত হলে এই তালিকা হালনাগাদ করতে হবে।
 */
