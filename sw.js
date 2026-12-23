const CACHE = 'quranix-v2.0.390-r49';
const UPDATE_SYSTEM_MARKER = './.qx-manual-update-v1';
const UPDATE_APPROVED_MARKER = './.qx-manual-update-approved-v1';
const FULL_SURAH_AUDIO_CACHE = 'quranix-full-surah-audio-v1';
let qxUpdateInProgress = false;

// Cached on first use. Later service worker updates only revalidate copies that are already cached.
const LAZY_ASSETS = [
  './assets/images/mushaf-madina-plain.svg',
  './assets/images/mushaf-madina-rosette.svg',
  './assets/images/divisions/dhaka.webp',
  './assets/images/divisions/chattogram.webp',
  './assets/images/divisions/rajshahi.webp',
  './assets/images/divisions/khulna.webp',
  './assets/images/divisions/barishal.webp',
  './assets/images/divisions/sylhet.webp',
  './assets/images/divisions/rangpur.webp',
  './assets/images/divisions/mymensingh.webp',
  './assets/icons/icon-32x32.png',
  './assets/icons/icon-48x48.png',
  './assets/icons/icon-180x180.png',
  './assets/icons/icon-maskable-192x192.png',
  './assets/icons/icon-maskable-512x512.png',
  './assets/icons/icon-512x512.png',
];

// Precached when the service worker installs.
const CORE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './src/quran/translation-report/translation-report.html',
  './src/quran/translation-report/translation-report.json',
  './manifest.json',
  './themes.json',
  './src/styles/tokens.css',
  './src/styles/base.css',
  './src/prayer-calendar/prayer-tools/prayer-tools.css',
  './src/styles/base-surfaces.css',
  './src/styles/base-search.css',
  './src/styles/base-components.css',
  './src/styles/base-responsive.css',
  './src/quran/quran-reader/quran-reader.css',
  './src/ui/picker.css',
  './src/features/shared-ui.css',
  './src/features/icon-map.css',
  './src/prayer-calendar/prayer-times/prayer-times.css',
  './src/prayer-calendar/hijri-calendar/hijri-calendar.css',
  './src/prayer-calendar/tasbih/tasbih.css',
  './src/library/tracker/tracker.css',
  './src/prayer-calendar/dua/dua.css',
  './src/quran/topics-dictionary/topics-dictionary.css',
  './src/settings/settings-panel.css',
  './src/home/dashboard-editor.css',
  './src/library/downloads/downloads.css',
  './src/ui/support.css',
  './src/features/features.css',
  './src/home/home-layout.css',
  './src/home/home-layout.css',
  './src/home/home-early-pass.css',
  './src/prayer-calendar/prayer-times/prayer-times-early-pass.css',
  './src/prayer-calendar/hijri-calendar/hijri-calendar-early-pass.css',
  './src/library/tracker/tracker-early-pass.css',
  './src/quran/topics-dictionary/topics-dictionary-early-pass.css',
  './src/settings/settings-early-pass.css',
  './src/home/dashboard-editor-early-pass.css',
  './src/styles/legacy/features-shared-second-pass.css',
  './src/quran/ayah-audio/ayah-audio.css',
  './src/quran/ayah-audio/full-player.css',
  './src/home/home-late-pass.css',
  './src/styles/legacy/features-tail-overrides.css',
  './src/styles/legacy/features-asma-dua-pass.css',
  './src/styles/legacy/features-hadith-settings-pass.css',
  './src/styles/legacy/features-shared-final.css',
  './src/styles/legacy/features-topic-overrides.css',
  './src/styles/legacy/features-final-overrides.css',
  './src/prayer-calendar/reminders/reminders.css',
  './src/settings/settings.css',
  './src/features/secondary.css',
  './src/library/library.css',
  './assets/fonts/material-symbols-rounded-w300.woff2',
  './assets/fonts/islamic-icons.ttf',
  './assets/fonts/hind-siliguri-400.woff',
  './assets/fonts/noorehuda.ttf',
  './assets/fonts/hind-siliguri-300.woff',
  './assets/fonts/hind-siliguri-500.woff',
  './assets/fonts/hind-siliguri-600.woff',
  './assets/fonts/hind-siliguri-700.woff',
  './assets/fonts/noto-naskh-arabic.woff',
  './assets/fonts/amiri-quran.woff2',
  './assets/fonts/scheherazade-new.ttf',
  './assets/fonts/noto-serif-bengali-400.woff2',
  './assets/fonts/noto-serif-bengali-700.woff2',
  './assets/fonts/kalpurush.ttf',
  './assets/icons/icon-192x192.png',
  './assets/icons/favicon.ico',
  './assets/icons/apple-touch-icon.png',
  './assets/fonts/TiroBangla-Regular-bn.woff2',
  './assets/fonts/TiroBangla-Italic-bn.woff2',
  './data/quran-data.js',
  './data/topics-dictionary.js',
  './data/district.js',
  './data/mushaf-indopak-15.json',
  './data/mushaf-meta.json',
  './assets/images/mushaf-indopak-plain.svg',
  './assets/images/mushaf-indopak-star.svg',
  './assets/fonts/digitalkhatt-indopak-vf.woff2',
  './data/tafsir-groups.js',
  './src/core/error-log.js',
  './src/core/utils.js',
  './src/ui/picker.js',
  './src/ui/dialogs.js',
  './src/ui/list-ui.js',
  './src/ui/accessibility.js',
  './src/settings/themes.js',
  './src/core/permissions.js',
  './src/quran/quran-reader/quran-reader.js',
  './src/navigation/navigation.js',
  './src/navigation/back-navigation.js',
  './src/navigation/launch-handlers.js',
  './src/navigation/page-header-controls.js',
  './src/navigation/back-navigation.js',
  './src/navigation/launch-handlers.js',
  './src/settings/settings.js',
  './src/ui/gestures.js',
  './src/quran/tafsir/tafsir-pages.js',
  './src/quran/tafsir/tafsir.js',
  './src/library/downloads/downloads.js',
  './data/hadith-data.js',
  './src/study/hadith/hadith.js',
  './src/library/tracker/tracker.js',
  './src/quran/asma-ul-husna/asma-ul-husna.js',
  './src/quran/ayah-audio/ayah-audio.js',
  './src/quran/ayah-audio/full-player.js',
  './src/quran/ayah-cards/ayah-cards.js',
  './src/quran/tajweed/tajweed.js',
  './src/quran/word-by-word/word-by-word.js',
  './src/quran/hifz/hifz.js',
  './src/quran/topics-dictionary/topics-dictionary.js',
  './src/quran/surah-audio/surah-audio.js',
  './src/quran/mushaf/mushaf.js',
  './src/prayer-calendar/prayer-times/prayer-times.js',
  './data/prayer-learn-data.js',
  './src/prayer-calendar/prayer-learn/prayer-learn.js',
  './src/prayer-calendar/qibla/qibla.js',
  './src/prayer-calendar/reminders/reminders.js',
  './data/hijri-events-data.js',
  './src/prayer-calendar/hijri-calendar/hijri-calendar.js',
  './src/prayer-calendar/tasbih/tasbih.js',
  './src/prayer-calendar/dua/dua.js',
  './src/library/khatam-planner/khatam-planner.js',
  './src/home/home.js',
  './src/library/my-space/my-space.js',
  './src/library/saved/saved.js',
  './src/ui/search.js',
  './src/library/backup-restore/backup-restore.js',
  './src/core/pwa.js',
  './src/library/library.js',
  './src/ui/more-menu.js',
  './src/library/cloud-sync/cloud-sync.js',
  './src/core/app-init.js',
  './src/study/document-reader/doqx.js',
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

/* True once this worker controls pages (not waiting). */
function qxIsActive() {
  if (self.serviceWorker) return self.serviceWorker.state === 'activated';
  return !self.registration.waiting;
}

async function copyCacheEntries(source, target) {
  const requests = await source.keys();
  for (const request of requests) {
    const response = await source.match(request);
    if (response) await target.put(request, response);
  }
}

/* First install of the manual updater: build the core cache and write the marker.
   Once the marker exists, later versions wait until the user taps the Update button. */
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
    const hasManualUpdater = previousCache && await previousCache.match(UPDATE_SYSTEM_MARKER);
    if (hasManualUpdater) return;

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
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Do not create an empty CACHE here; it would shadow the approved cache.
    const cache = (await caches.has(CACHE)) ? await caches.open(CACHE) : null;
    const updateApproved = cache && await cache.match(UPDATE_APPROVED_MARKER);
    // A waiting worker may activate merely because the user closed the app.
    // Keep the previous offline cache until the in-app Update action succeeds.
    if (updateApproved) await cleanOldCaches();
    await self.clients.claim();
  })());
});

async function cacheFirst(request, cacheRequest) {
  const cache = await caches.open(CACHE);
  let cached = await cache.match(cacheRequest);
  if (!cached) {
    // If the new worker auto-activated before the user approved its update,
    // continue serving the previous app cache without sacrificing offline use.
    const previous = await previousAppCache();
    if (previous) cached = await previous.match(cacheRequest);
  }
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
  if (!event.data || event.data.type !== 'QX_INSTALL_UPDATE') return;
  const reply = event.ports && event.ports[0];
  if (qxUpdateInProgress) {
    if (reply) reply.postMessage({ ok: false, error: 'একটি আপডেট ইতিমধ্যে চলছে। সেটি শেষ হলে আবার চেষ্টা করুন।' });
    return;
  }
  qxUpdateInProgress = true;
  // Never let a failed update delete the currently active app cache if a
  // release accidentally reuses its cache name instead of bumping CACHE.
  let preserveExistingCache = false;
  event.waitUntil((async () => {
    try {
      const cacheNamesBeforeUpdate = await caches.keys();
      if (cacheNamesBeforeUpdate.includes(CACHE)) {
        const existingTarget = await caches.open(CACHE);
        if (await existingTarget.match(UPDATE_SYSTEM_MARKER)) {
          preserveExistingCache = true;
          throw new Error('Update cache name matches the active app cache; bump the CACHE version before releasing.');
        }
      }

      const files = Array.isArray(event.data.files) ? event.data.files : [];
      const totalBytes = Math.max(0, Number(event.data.totalBytes) || files.reduce((sum, file) => sum + Math.max(0, Number(file && file.bytes) || 0), 0));
      if (!files.length) throw new Error('Update file list is empty');

      const manifestUrls = new Set();
      let manifestBytes = 0;
      for (const file of files) {
        const path = typeof file === 'string' ? file : file && file.url;
        const expectedBytes = typeof file === 'string' ? 0 : Number(file && file.bytes);
        if (typeof path !== 'string' || !path.trim()) throw new Error('Invalid update path');
        if (!Number.isSafeInteger(expectedBytes) || expectedBytes <= 0) throw new Error('Invalid expected file size: ' + path);
        const url = new URL(path, self.registration.scope);
        if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope) || url.search || url.hash) throw new Error('Update path is outside the app scope');
        if (manifestUrls.has(url.href)) throw new Error('Duplicate update path: ' + path);
        manifestUrls.add(url.href);
        manifestBytes += expectedBytes;
      }
      if (totalBytes !== manifestBytes) throw new Error('Update total size does not match file list');

      for (const asset of CORE_ASSETS) {
        if (asset === './') continue;
        const requiredUrl = new URL(asset, self.registration.scope).href;
        if (!manifestUrls.has(requiredUrl)) throw new Error('Update manifest missing core asset: ' + asset);
      }

      const previousCache = await previousAppCache();
      if (!previousCache || !(await previousCache.match(UPDATE_SYSTEM_MARKER))) {
        throw new Error('Previous app cache is unavailable');
      }

      const cache = await caches.open(CACHE);
      await copyCacheEntries(previousCache, cache);
      await syncCachedLazyAssets(cache, previousCache);

      const updated = new Set();
      let completedBytes = 0;
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        const path = typeof file === 'string' ? file : file && file.url;
        const expectedBytes = Math.max(0, Number(file && file.bytes) || 0);
        if (typeof path !== 'string' || !path.trim()) throw new Error('Invalid update path');
        const url = new URL(path, self.registration.scope);
        if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope) || url.search || url.hash) throw new Error('Update path is outside the app scope');
        if (updated.has(url.href)) continue;
        updated.add(url.href);

        const response = await fetch(new Request(url.href, { cache: 'no-store' }));
        if (!response || !response.ok) throw new Error('Could not download ' + path);
        // In browsers without a readable response stream, arrayBuffer() is the
        // only fallback. Reject a clearly oversized identity response before
        // allocating that buffer; compressed Content-Length is not comparable
        // to the decoded manifest byte count.
        const contentEncoding = response.headers.get('content-encoding');
        const declaredLength = Number(response.headers.get('content-length'));
        if ((!contentEncoding || contentEncoding.toLowerCase() === 'identity') &&
            Number.isSafeInteger(declaredLength) && declaredLength > expectedBytes) {
          throw new Error('Downloaded file exceeds manifest size: ' + path);
        }
        const headers = new Headers(response.headers);
        headers.delete('content-length');
        headers.delete('content-encoding');
        headers.delete('transfer-encoding');
        const chunks = [];
        let fileBytes = 0;
        if (response.body && typeof response.body.getReader === 'function') {
          const reader = response.body.getReader();
          while (true) {
            const part = await reader.read();
            if (part.done) break;
            fileBytes += part.value.byteLength;
            if (fileBytes > expectedBytes) {
              try { await reader.cancel(); } catch (cancelError) {}
              throw new Error('Downloaded file exceeds manifest size: ' + path);
            }
            chunks.push(part.value);
            if (reply) reply.postMessage({
              type: 'progress',
              loaded: completedBytes + (expectedBytes > 0 ? Math.min(fileBytes, expectedBytes) : fileBytes),
              totalBytes: totalBytes,
              fileIndex: index + 1,
              fileCount: files.length,
              path: path
            });
          }
        } else {
          const buffer = await response.arrayBuffer();
          chunks.push(buffer);
          fileBytes = buffer.byteLength;
        }
        if (fileBytes !== expectedBytes) {
          throw new Error('File size mismatch for ' + path + ': expected ' + expectedBytes + ' bytes, received ' + fileBytes);
        }
        const storedResponse = new Response(new Blob(chunks, { type: headers.get('content-type') || 'application/octet-stream' }), {
          status: response.status,
          statusText: response.statusText,
          headers: headers
        });
        await cache.put(url.href, storedResponse);
        if (url.pathname.endsWith('/index.html')) {
          const rootResponse = await cache.match(url.href);
          if (rootResponse) await cache.put(new URL('./', self.registration.scope).href, rootResponse.clone());
        }
        completedBytes += expectedBytes > 0 ? expectedBytes : fileBytes;
        if (reply) reply.postMessage({ type: 'progress', loaded: completedBytes, totalBytes: totalBytes, fileIndex: index + 1, fileCount: files.length, path: path });
      }

      await cache.put(UPDATE_SYSTEM_MARKER, new Response('1'));
      await cache.put(UPDATE_APPROVED_MARKER, new Response('1'));
      if (qxIsActive()) await cleanOldCaches();
      else await self.skipWaiting();
      if (reply) reply.postMessage({ ok: true, count: updated.size });
    } catch (error) {
      if (!preserveExistingCache) await caches.delete(CACHE);
      console.warn('[Quranix SW] App update failed', error);
      if (reply) reply.postMessage({ ok: false, error: error && error.message ? error.message : 'Update failed' });
    } finally {
      qxUpdateInProgress = false;
    }
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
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
  event.respondWith(cacheFirst(request, cacheRequest));
});
