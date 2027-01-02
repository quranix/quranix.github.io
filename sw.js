const CACHE = "quranix-v2.53.1-r19";
// SUB_FEATURES = 345
const UPDATE_SYSTEM_MARKER = './.qx-manual-update-v1';
const UPDATE_APPROVED_MARKER = './.qx-manual-update-approved-v1';
const FULL_SURAH_AUDIO_CACHE = 'quranix-full-surah-audio-v1';
importScripts('./sw-early.js');

// Cached on first use. Later service worker updates only revalidate copies that are already cached.
const LAZY_ASSETS = [
  './assets/images/pattern-arabic.webp',
  './assets/images/pattern-khatam.webp',
  './assets/images/pattern-irani.webp',
  './assets/images/pattern-jamdani.webp',
  './assets/images/pattern-mughal.webp',
  './assets/images/pattern-art-deco.webp',
  './assets/images/pattern-siriyan.webp',
  './assets/images/pattern-turkey.webp',
  './assets/images/pattern-palestine.webp',
  './assets/images/mushaf-madina-plain.svg',
  './assets/images/mushaf-madina-rosette.svg',
  './data/districts/dhaka_lalbagh_fort.webp',
  './data/districts/chattogram_port.webp',
  './data/districts/rajshahi_puthia_temple_mango_silk.webp',
  './data/districts/khulna_sundarbans.webp',
  './data/districts/barishal.webp',
  './data/districts/sylhet.webp',
  './data/districts/rangpur.webp',
  './data/districts/mymensingh.webp',
  './assets/icons/icon-maskable-192x192.png',
];

// Precached when the service worker installs.
const CORE_ASSETS = [
  './assets/images/quranix-brand-hero.webp',
  './',
  './index.html',
  './privacy.html',
  './src/quran/translation-report.html',
  './src/quran/translation-report.json',
  './manifest.json',
  './themes.json',
  './src/styles/tokens.css',
  './src/styles/base.css',
  './src/styles/scrollbar.css',
  './src/prayer-calendar/prayer-tools.css',
  './src/styles/base-surfaces.css',
  './src/styles/base-search.css',
  './src/styles/base-components.css',
  './src/styles/base-responsive.css',
  './src/quran/quran-reader.css',
  './src/ui/picker.css',
  './src/features/shared-ui.css',
  './src/features/icon-map.css',
  './src/prayer-calendar/prayer-times.css',
  './src/prayer-calendar/hijri-calendar.css',
  './src/prayer-calendar/tasbih.css',
  './src/library/tracker.css',
  './src/prayer-calendar/dua.css',
  './src/quran/topics-dictionary.css',
  './src/settings/settings-panel.css',
  './src/home/dashboard-editor.css',
  './src/library/downloads.css',
  './src/ui/support.css',
  './src/features/features.css',
  './src/home/home-layout.css',
  './src/home/home-quick-actions.css',
  './src/prayer-calendar/prayer-times-layout.css',
  './src/prayer-calendar/hijri-calendar-ui.css',
  './src/library/tracker-layout.css',
  './src/quran/ayah-audio.css',
  './src/quran/full-player.css',
  './src/features/ui-states.css',
  './src/features/app-components.css',
  './src/prayer-calendar/reminders.css',
  './src/settings/settings.css',
  './src/features/secondary.css',
  './src/library/library.css',
  './src/library/ramzan-30-asor.css',
  './assets/fonts/material-symbols-rounded-w300.woff2',
  './assets/fonts/islamic-icons.ttf',
  './assets/fonts/quranix-icons.woff2',
  './assets/fonts/hind-siliguri-400.woff2',
  './assets/fonts/noorehuda.ttf',
  './assets/fonts/hind-siliguri-300.woff2',
  './assets/fonts/hind-siliguri-500.woff2',
  './assets/fonts/hind-siliguri-600.woff2',
  './assets/fonts/hind-siliguri-700.woff2',
  './assets/fonts/noto-naskh-arabic.woff2',
  './assets/fonts/amiri-quran.woff2',
  './assets/fonts/scheherazade-new.woff2',
  './assets/fonts/noto-serif-bengali-400.woff2',
  './assets/fonts/noto-serif-bengali-700.woff2',
  './assets/fonts/kalpurush.ttf',
  './assets/icons/icon-192x192.png',
  './assets/icons/favicon.ico',
  './assets/icons/apple-touch-icon.png',
  './assets/fonts/TiroBangla-Regular-bn.woff2',
  './assets/fonts/TiroBangla-Italic-bn.woff2',
  './data/quran-data.js',
  './data/topics-data.js',
  './data/dictionary-data.js',
  './data/district.js',
  './data/mushaf-indopak-15.json',
  './data/mushaf-meta.json',
  './assets/images/mushaf-indopak-plain.svg',
  './assets/images/mushaf-indopak-star.svg',
  './assets/fonts/digitalkhatt-indopak-vf.woff2',
  './data/tafsir-groups.js',
  './src/core/error-log.js',
  './src/core/icons-pending.js',
  './src/core/theme-first-paint.js',
  './src/core/in-app-detect.js',
  './src/navigation/restore-page.js',
  './src/quran/audio-bar-height.js',
  './src/quran/reader-progress-offset.js',
  './src/ui/donate-page.js',
  './src/core/splash-hide.js',
  './src/navigation/nav-height.js',
  './src/core/utils.js',
  './src/ui/picker.js',
  './src/ui/dialogs.js',
  './src/ui/list-ui.js',
  './src/ui/accessibility.js',
  './src/settings/themes.js',
  './src/core/permissions.js',
  './src/quran/quran-reader.js',
  './src/navigation/navigation.js',
  './src/navigation/back-navigation.js',
  './src/navigation/launch-handlers.js',
  './src/navigation/page-header-controls.js',
  './src/settings/settings.js',
  './src/ui/gestures.js',
  './src/quran/tafsir-pages.js',
  './src/quran/tafsir.js',
  './src/library/downloads.js',
  './data/hadith-data.js',
  './src/study/hadith.js',
  './src/library/tracker.js',
  './src/quran/asma-ul-husna.js',
  './src/quran/ayah-audio.js',
  './src/quran/full-player.js',
  './src/quran/ayah-cards.js',
  './src/quran/tajweed.js',
  './src/quran/word-by-word.js',
  './src/quran/hifz.js',
  './src/quran/topics.js',
  './src/quran/dictionary.js',
  './src/quran/surah-audio.js',
  './src/quran/mushaf.js',
  './src/prayer-calendar/prayer-times.js',
  './data/prayer-learn-data.js',
  './src/prayer-calendar/prayer-learn.js',
  './src/prayer-calendar/qibla.js',
  './src/prayer-calendar/reminders.js',
  './data/hijri-events-data.js',
  './src/prayer-calendar/hijri-calendar.js',
  './src/prayer-calendar/tasbih.js',
  './src/prayer-calendar/dua.js',
  './src/library/khatam-planner.js',
  './src/home/home.js',
  './src/library/my-space.js',
  './src/library/saved.js',
  './src/ui/search.js',
  './src/library/backup-restore.js',
  './src/core/pwa.js',
  './src/library/library.js',
  './src/library/ramzan-30-asor.js',
  './src/ui/app-search.js',
  './src/ui/more-menu.js',
  './src/ui/scrollbar.js',
  './src/library/cloud-sync.js',
  './src/core/app-init.js',
  './src/study/doqx.js',
  './assets/libs/pdf.min.mjs',
  './assets/libs/pdf.worker.min.mjs',
  './assets/libs/wasm/jbig2.wasm',
  './assets/libs/wasm/openjpeg.wasm',
  './assets/libs/wasm/qcms_bg.wasm',
  './audio/surah-audio-manifest.json'
];



async function cleanOldCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(key =>
        key.startsWith('quranix-v') &&
        key !== CACHE
      )
      .map(key => caches.delete(key))
  );
}

/* Revalidates an asset with the validators (ETag/Last-Modified) of the previously cached copy.
   A 304 response keeps the old copy; a 200 response stores the new one. */
async function refreshCachedAsset(cache, url, required, previousCache) {
  let previous = null;
  let usableCopyInTarget = false;
  try {
    if (previousCache) previous = await previousCache.match(url);
    if (previous && previousCache && previousCache !== cache) {
      await cache.put(url, previous.clone());
      usableCopyInTarget = true;
    } else if (previous) {
      usableCopyInTarget = true;
    }
    if (!previous) {
      previous = await cache.match(url);
      usableCopyInTarget = !!previous;
    }
  } catch (error) {
    // A source-cache read or target-cache write failure must not be treated
    // as proof that the required asset is available in the new cache.
  }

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
    if (response && response.status === 304) return usableCopyInTarget;
    if (response && response.ok) {
      await cache.put(url, response.clone());
      return true;
    }
  } catch (error) {}

  return usableCopyInTarget || !required;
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

async function installAsset(cache, url, required, previousCache) {
  const ok = await refreshCachedAsset(cache, url, required, previousCache);
  if (!ok && required) throw new Error('Core asset sync failed: ' + url);
  return ok;
}

/* Newest cache that carries the updater marker; else the newest older cache. */
async function previousAppCache() {
  const names = (await caches.keys()).filter(key =>
    key.startsWith('quranix-v') &&
    key !== CACHE
  );
  for (let i = names.length - 1; i >= 0; i--) {
    const cache = await caches.open(names[i]);
    if (await cache.match(UPDATE_SYSTEM_MARKER)) return cache;
  }
  return names.length ? caches.open(names[names.length - 1]) : null;
}

/* A MAJOR update waits for the user's consent. Apps without the consent button update as before. */
async function majorUpdateBlocked(previousCache) {
  const major = name => Number((/^quranix-v(\d+)\./.exec(name) || [])[1] || 0);
  const installed = Math.max(0, ...(await caches.keys()).filter(key => key !== CACHE).map(major));
  if (!previousCache || !installed || major(CACHE) <= installed) return false;
  const page = await previousCache.match('./src/core/pwa.js');
  if (!page || !(await page.text()).includes('qx-update-consent')) return false;
  const consent = await caches.open('qx-update-consent');
  return !(await consent.match('./major-' + major(CACHE)));
}

/* Updates download in the background and go live once every app window is closed. */
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // A reused CACHE name can point at the currently active offline app.
    // Abort before entering the install cleanup block so it cannot be deleted.
    const existingCacheNames = await caches.keys();
    if (existingCacheNames.includes(CACHE)) {
      const existingCache = await caches.open(CACHE);
      if (await existingCache.match(UPDATE_SYSTEM_MARKER)) {
        throw new Error('Service Worker cache version was reused; bump CACHE before installing.');
      }
    }

    const previousCache = await previousAppCache();
    if (await majorUpdateBlocked(previousCache)) throw new Error('Major update is waiting for user consent.');

    const cache = await caches.open(CACHE);
    try {
      for (let i = 0; i < CORE_ASSETS.length; i += 4) {
        await Promise.all(
          CORE_ASSETS.slice(i, i + 4).map(url => installAsset(cache, url, true, previousCache))
        );
      }
      await syncCachedLazyAssets(cache, previousCache);
      await cache.put(UPDATE_SYSTEM_MARKER, new Response('1'));
      await cache.put(UPDATE_APPROVED_MARKER, new Response('1'));
      // Only a first install takes over at once; an open page keeps its own version.
      if (!previousCache) await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await cleanOldCaches();
    await self.clients.claim();
  })());
});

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

/* A notification click opens the page in data.url (for example ./?action=prayer).
   An open app window is focused and moved to that page; otherwise a new window opens.
   Only URLs inside this site's scope are accepted; anything else opens the app home. */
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
  if (event.data && event.data.type === 'QX_GET_VERSION') {
    const port = event.ports && event.ports[0];
    if (port) port.postMessage({ version: CACHE.match(/^quranix-(v\d+\.\d+\.\d+)/)?.[1] || '', cacheVersion: CACHE });
    return;
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Moon-sighting dates must always come fresh from the network.
  if (url.pathname.endsWith('/hijri-months.json')) return;
  if (url.pathname.endsWith('/update.json')) {
    event.respondWith(fetch(new Request(request, { cache: 'no-store' })));
    return;
  }
  if (url.pathname.endsWith('/audio/surah-audio-manifest.json')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(new Request(request, { cache: 'no-store' }));
        if (response && response.ok) {
          const body = await response.clone().text();
          const rows = JSON.parse(body);
          if (!Array.isArray(rows) || rows.length !== 114) {
            throw new Error('Invalid surah audio manifest');
          }
          await cache.put(request, response.clone());
          return response;
        }
      } catch (error) {}
      const cached = await cache.match(request);
      if (cached) return cached;
      return new Response('Surah audio manifest unavailable', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    })());
    return;
  }
  if (/\.(mp3|m4a|ogg|wav|aac)$/i.test(url.pathname)) return;
  // Madinah Mushaf is stored only after the user's explicit Download Manager action.
  if (/\/data\/mushaf-madina-15\.json$|\/assets\/fonts\/digitalkhatt-new-madina-vf\.woff2$/i.test(url.pathname)) return;
  // Ignore the query string on navigations (?action=... shortcuts, ?share_*=... share target) so the cached page still opens offline.
  const ignoreSearch = request.mode === 'navigate' || url.pathname.includes('/api/') || url.pathname.includes('quran-data');
  const cacheRequest = ignoreSearch ? new Request(url.origin + url.pathname) : request;
  event.respondWith((async () =>
    (await qxEarlyRespond(request).catch(() => null)) || cacheFirst(request, cacheRequest)
  )());
});
