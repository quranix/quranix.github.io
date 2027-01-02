/* Early Access layer, loaded by sw.js. Stable caches are only read here. */
const QX_EARLY_PREFIX = 'quranix-early-';
const QX_EARLY_STATE = 'quranix-early-state';
const QX_EARLY_RAW = 'https://raw.githubusercontent.com/quranix/quranix.github.io/';
const QX_EARLY_TYPES = {
  html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css',
  json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml',
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2',
  woff: 'font/woff', ttf: 'font/ttf', txt: 'text/plain'
};
let qxEarlyQueue = Promise.resolve();

/* Runs state changes one at a time. */
function qxEarlyLock(task) {
  const run = qxEarlyQueue.then(task, task);
  qxEarlyQueue = run.catch(() => {});
  return run;
}

const qxEarlyKey = () => new URL('./__qx_early__', self.registration.scope).href;
const qxStableVersion = () => CACHE.match(/v(\d+\.\d+\.\d+)/)[1];

async function qxEarlyRead() {
  if (!(await caches.has(QX_EARLY_STATE))) return null;
  const saved = await (await caches.open(QX_EARLY_STATE)).match(qxEarlyKey());
  return saved ? saved.json() : null;
}

async function qxEarlyWrite(state) {
  await (await caches.open(QX_EARLY_STATE)).put(qxEarlyKey(), new Response(JSON.stringify(state)));
}

async function qxEarlyDrop(keep = []) {
  const names = await caches.keys();
  await Promise.all(names
    .filter(name => name.startsWith(QX_EARLY_PREFIX) && name !== QX_EARLY_STATE && !keep.includes(name))
    .map(name => caches.delete(name)));
}

async function qxStableMatch(url) {
  const current = (await caches.has(CACHE)) ? await (await caches.open(CACHE)).match(url) : null;
  if (current) return current;
  const previous = await previousAppCache();
  return previous ? previous.match(url) : null;
}

async function qxEarlyPreviousMatch(url, sha256, names) {
  for (const name of names) {
    if (!(await caches.has(name))) continue;
    const cached = await (await caches.open(name)).match(url);
    if (cached && await qxSha256(cached) === sha256) return cached;
  }
  return null;
}

/* True once the official build in this worker is installed or approved. */
async function qxStableApproved() {
  return (await caches.has(CACHE)) && !!(await (await caches.open(CACHE)).match(UPDATE_APPROVED_MARKER));
}

async function qxSha256(response) {
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

/* Downloads one file from the pinned commit and verifies it. */
async function qxEarlyFetch(commit, file) {
  const path = file.url.replace(/^\.\//, '');
  const response = await fetch(QX_EARLY_RAW + commit + '/' + path, { cache: 'no-store' });
  if (!response.ok) throw new Error(path + ' নামানো যায়নি।');
  const data = await response.arrayBuffer();
  const type = QX_EARLY_TYPES[path.split('.').pop().toLowerCase()] || 'application/octet-stream';
  const stored = new Response(data, { headers: { 'Content-Type': type } });
  if (await qxSha256(stored) !== file.sha256) throw new Error(path + ' ফাইল মেলেনি।');
  return stored;
}

function qxEarlyIndex(manifest) {
  const files = {};
  for (const file of manifest.files) {
    files[new URL(file.url, self.registration.scope).pathname] = file;
  }
  return files;
}

/* Fetches early.json and prepares changed files. The build goes live on the next app open. */
async function qxEarlyCheck(report) {
  const state = await qxEarlyRead();
  if (!state || !state.on) return state;
  const response = await fetch(QX_EARLY_RAW + 'early/early.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Early তালিকা পাওয়া যায়নি।');
  const manifest = await response.json();
  if (!/^[0-9a-f]{40}$/.test(manifest.commit) || !/^\d+\.\d+\.\d+$/.test(manifest.version) || !Array.isArray(manifest.files)) {
    throw new Error('Early তালিকায় ভুল আছে।');
  }
  const a = manifest.version.split('.').map(Number);
  const b = qxStableVersion().split('.').map(Number);
  const diff = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  if (diff <= 0 || [state.bad, state.active && state.active.commit, state.pending && state.pending.commit].includes(manifest.commit)) return state;

  const name = QX_EARLY_PREFIX + manifest.commit;
  const cache = await caches.open(name);
  const previousNames = [state.active, state.pending].filter(Boolean)
    .map(build => QX_EARLY_PREFIX + build.commit)
    .filter(previousName => previousName !== name);
  const same = [];
  try {
    let done = 0;
    for (const file of manifest.files) {
      if (report) report(Math.floor(done++ * 100 / manifest.files.length));
      const url = new URL(file.url, self.registration.scope);
      if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) throw new Error('ফাইলের ঠিকানা অ্যাপের বাইরে।');
      const cached = await cache.match(url.href);
      if (cached && await qxSha256(cached) === file.sha256) continue;
      if (cached) await cache.delete(url.href);
      const stable = await qxStableMatch(url.href);
      if (stable && await qxSha256(stable) === file.sha256) { same.push(url.pathname); continue; }
      const previous = await qxEarlyPreviousMatch(url.href, file.sha256, previousNames);
      if (previous) { await cache.put(url.href, previous); continue; }
      // Uncached lazy files are fetched on first use instead.
      if (stable || !LAZY_ASSETS.includes(file.url)) {
        await cache.put(url.href, await qxEarlyFetch(manifest.commit, file));
      }
    }
  } catch (error) {
    // Keep verified entries so a later retry can reuse them.
    throw error;
  }

  return qxEarlyLock(async () => {
    const latest = await qxEarlyRead();
    if (!latest || !latest.on) { await caches.delete(name); return latest; }
    latest.pending = { version: manifest.version, commit: manifest.commit, base: CACHE, files: qxEarlyIndex(manifest), same };
    await qxEarlyWrite(latest);
    return latest;
  });
}

/* Decides the layer for a page load. */
async function qxEarlyNavigate() {
  return qxEarlyLock(async () => {
    const state = await qxEarlyRead();
    if (!state || !state.on) return state;
    let changed = false;
    // An official release replaces the early build.
    if (await qxStableApproved()) {
      for (const key of ['active', 'pending']) {
        if (state[key] && state[key].base !== CACHE) { delete state[key]; state.boots = 0; changed = true; }
      }
    }
    const windows = await self.clients.matchAll({ type: 'window' });
    if (state.pending && windows.length <= 1) {
      state.active = state.pending;
      delete state.pending;
      state.boots = 0;
      changed = true;
    }
    if (state.active) {
      // Two page loads without a ready signal mean the build is broken.
      if (state.boots >= 2) {
        state.bad = state.active.commit;
        delete state.active;
        state.boots = 0;
      } else {
        state.boots = (state.boots || 0) + 1;
      }
      changed = true;
    }
    if (changed) {
      await qxEarlyWrite(state);
      await qxEarlyDrop([state.active, state.pending].filter(Boolean).map(b => QX_EARLY_PREFIX + b.commit));
    }
    return state;
  });
}

/* Returns the early response, or null so that stable handles the request. */
async function qxEarlyRespond(request) {
  const state = request.mode === 'navigate' ? await qxEarlyNavigate() : await qxEarlyRead();
  const build = state && state.on && state.active;
  if (!build || (build.base !== CACHE && await qxStableApproved())) return null;
  const url = new URL(request.url);
  let path = url.pathname;
  if (path === new URL(self.registration.scope).pathname) path += 'index.html';
  const file = build.files[path];
  if (!file || build.same.includes(path)) return null;
  const href = url.origin + path;
  const cache = await caches.open(QX_EARLY_PREFIX + build.commit);
  const cached = await cache.match(href);
  if (cached) return cached;
  const stable = await qxStableMatch(href);
  if (stable && await qxSha256(stable) === file.sha256) return stable;
  try {
    const response = await qxEarlyFetch(build.commit, file);
    await cache.put(href, response.clone());
    return response;
  } catch (error) {
    return new Response('Offline', { status: 503 });
  }
}

async function qxEarlyCommand(type, on, report) {
  if (type === 'QX_EARLY_SET') {
    await qxEarlyLock(async () => {
      if (on) await qxEarlyWrite(Object.assign({ boots: 0 }, await qxEarlyRead(), { on: true, bad: null }));
      else {
        const state = await qxEarlyRead();
        if (state) {
          state.on = false;
          state.boots = 0;
          await qxEarlyWrite(state);
          await qxEarlyDrop([state.active, state.pending].filter(Boolean).map(build => QX_EARLY_PREFIX + build.commit));
        }
      }
    });
    if (on) return qxEarlyCheck(report);
  }
  if (type === 'QX_EARLY_CHECK') return qxEarlyCheck();
  if (type === 'QX_EARLY_BOOT_OK') {
    await qxEarlyLock(async () => {
      const state = await qxEarlyRead();
      if (state && state.boots) { state.boots = 0; await qxEarlyWrite(state); }
    });
  }
  return qxEarlyRead();
}

self.addEventListener('message', event => {
  const data = event.data || {};
  if (typeof data.type !== 'string' || !data.type.startsWith('QX_EARLY_')) return;
  const reply = event.ports && event.ports[0];
  const report = percent => reply && reply.postMessage({ type: 'progress', percent });
  event.waitUntil(qxEarlyCommand(data.type, data.on === true, report).then(
    state => reply && reply.postMessage({
      ok: true,
      on: !!(state && state.on),
      version: state && state.on && state.active ? state.active.version : '',
      pending: state && state.on && state.pending ? state.pending.version : '',
      broken: !!(state && state.bad)
    }),
    error => reply && reply.postMessage({ ok: false, error: error.message })
  ));
});
