import { access, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const pass = (message) => console.log("✓ " + message);
const fail = (message) => errors.push(message);
const read = (file) => readFile(path.join(root, file), "utf8");

const expectedStyles = [
  "src/styles/tokens.css",
  "src/styles/base.css",
  "src/prayer-calendar/prayer-tools/prayer-tools.css",
  "src/styles/base-surfaces.css",
  "src/styles/base-search.css",
  "src/styles/base-components.css",
  "src/styles/base-responsive.css",
  "src/quran/quran-reader/quran-reader.css",
  "src/ui/picker.css",
  "src/features/shared-ui.css",
  "src/features/icon-map.css",
  "src/prayer-calendar/prayer-times/prayer-times.css",
  "src/prayer-calendar/hijri-calendar/hijri-calendar.css",
  "src/prayer-calendar/tasbih/tasbih.css",
  "src/library/tracker/tracker.css",
  "src/prayer-calendar/dua/dua.css",
  "src/quran/topics-dictionary/topics-dictionary.css",
  "src/settings/settings-panel.css",
  "src/home/dashboard-editor.css",
  "src/library/downloads/downloads.css",
  "src/ui/support.css",
  "src/features/features.css",
  "src/home/home-layout.css",
  "src/home/home-early-pass.css",
  "src/prayer-calendar/prayer-times/prayer-times-early-pass.css",
  "src/prayer-calendar/hijri-calendar/hijri-calendar-early-pass.css",
  "src/library/tracker/tracker-early-pass.css",
  "src/quran/topics-dictionary/topics-dictionary-early-pass.css",
  "src/settings/settings-early-pass.css",
  "src/home/dashboard-editor-early-pass.css",
  "src/styles/legacy/features-shared-second-pass.css",
  "src/quran/ayah-audio/ayah-audio.css",
  "src/quran/ayah-audio/full-player.css",
  "src/home/home-late-pass.css",
  "src/styles/legacy/features-tail-overrides.css",
  "src/styles/legacy/features-asma-dua-pass.css",
  "src/styles/legacy/features-hadith-settings-pass.css",
  "src/styles/legacy/features-shared-final.css",
  "src/styles/legacy/features-topic-overrides.css",
  "src/styles/legacy/features-final-overrides.css",
  "src/prayer-calendar/reminders/reminders.css",
  "src/settings/settings.css",
  "src/features/secondary.css",
  "src/library/library.css"
];

const expectedScripts = [
  "data/quran-data.js",
  "data/topics-dictionary.js",
  "data/district.js",
  "src/core/error-log.js",
  "src/core/utils.js",
  "src/ui/picker.js",
  "src/ui/dialogs.js",
  "src/ui/list-ui.js",
  "src/ui/accessibility.js",
  "src/settings/themes.js",
  "src/core/permissions.js",
  "src/quran/quran-reader/quran-reader.js",
  "src/navigation/navigation.js",
  "src/navigation/back-navigation.js",
  "src/navigation/launch-handlers.js",
  "src/navigation/page-header-controls.js",
  "src/settings/settings.js",
  "src/ui/gestures.js",
  "src/quran/tafsir/tafsir-pages.js",
  "src/quran/tafsir/tafsir.js",
  "src/library/downloads/downloads.js",
  "data/hadith-data.js",
  "src/study/hadith/hadith.js",
  "src/library/tracker/tracker.js",
  "src/quran/asma-ul-husna/asma-ul-husna.js",
  "src/quran/ayah-audio/ayah-audio.js",
  "src/quran/ayah-audio/full-player.js",
  "src/quran/ayah-cards/ayah-cards.js",
  "src/quran/tajweed/tajweed.js",
  "src/quran/word-by-word/word-by-word.js",
  "src/quran/hifz/hifz.js",
  "src/quran/topics-dictionary/topics-dictionary.js",
  "src/quran/surah-audio/surah-audio.js",
  "src/quran/mushaf/mushaf.js",
  "src/prayer-calendar/prayer-times/prayer-times.js",
  "data/prayer-learn-data.js",
  "src/prayer-calendar/prayer-learn/prayer-learn.js",
  "src/prayer-calendar/qibla/qibla.js",
  "src/prayer-calendar/reminders/reminders.js",
  "data/hijri-events-data.js",
  "src/prayer-calendar/hijri-calendar/hijri-calendar.js",
  "src/prayer-calendar/tasbih/tasbih.js",
  "src/prayer-calendar/dua/dua.js",
  "src/library/khatam-planner/khatam-planner.js",
  "src/home/home.js",
  "src/library/my-space/my-space.js",
  "src/library/saved/saved.js",
  "src/ui/search.js",
  "src/library/backup-restore/backup-restore.js",
  "src/core/pwa.js",
  "src/library/library.js",
  "src/ui/more-menu.js",
  "src/library/cloud-sync/cloud-sync.js",
  "src/core/app-init.js"
];

function compareOrder(label, actual, expected) {
  if (actual.length !== expected.length || actual.some((value, index) => value !== expected[index])) {
    fail(
      label + " order mismatch.\n  Expected: " + expected.join(" -> ") +
      "\n  Found:    " + (actual.length ? actual.join(" -> ") : "(none)")
    );
    return false;
  }
  pass(label + " order is correct (" + actual.length + " entries)");
  return true;
}

// Every url() in a stylesheet resolves from that file's own folder.
for (const style of expectedStyles) {
  for (const [, url] of (await read(style)).matchAll(/url\(\s*["']?([^"')]+)/g)) {
    if (/^(data:|https?:|#)/.test(url)) continue;
    const target = path.join(path.dirname(style), url.split(/[?#]/)[0]);
    await access(path.join(root, target)).catch(() => fail(style + " has a broken url(): " + url));
  }
}

function readSwArray(source, name) {
  const match = source.match(new RegExp("const\\s+" + name + "\\s*=\\s*\\[([\\s\\S]*?)\\];"));
  if (!match) {
    fail("Could not find " + name + " array in sw.js.");
    return [];
  }
  return [...match[1].matchAll(/["']([^"']+)["']/g)].map((item) => item[1]);
}

function safeRepoPath(url) {
  if (typeof url !== "string" || !url.startsWith("./")) return null;
  const relative = url.slice(2);
  const parts = relative.split("/");
  if (!relative || parts.some((part) => !part || part === "." || part === "..")) return null;
  const absolute = path.resolve(root, ...parts);
  const fromRoot = path.relative(root, absolute);
  if (!fromRoot || fromRoot.startsWith("..") || path.isAbsolute(fromRoot)) return null;
  return { relative: fromRoot, absolute };
}

async function checkFile(relative, label) {
  const target = path.join(root, relative);
  try {
    await access(target);
    const info = await stat(target);
    if (!info.isFile()) throw new Error("not a regular file");
  } catch (error) {
    fail(label + " is missing or invalid: " + relative + " (" + error.message + ")");
    return false;
  }
  return true;
}

let index;
let sw;
let update;
try {
  [index, sw, update] = await Promise.all([
    read("index.html"),
    read("sw.js"),
    read("update.json")
  ]);
  update = JSON.parse(update);
} catch (error) {
  console.error("✗ Could not read required repository files:", error.message);
  process.exit(1);
}

function extractStartTagAttributes(source, tagName) {
  const html = String(source || "");
  const lower = html.toLowerCase();
  const needle = "<" + tagName.toLowerCase();
  const tags = [];
  let cursor = 0;

  while (cursor < html.length) {
    const start = lower.indexOf(needle, cursor);
    if (start < 0) break;

    const commentStart = lower.lastIndexOf("<!--", start);
    const commentEnd = lower.lastIndexOf("-->", start);
    if (commentStart > commentEnd) {
      const closeComment = lower.indexOf("-->", start);
      if (closeComment < 0) break;
      cursor = closeComment + 3;
      continue;
    }

    const boundary = lower.charAt(start + needle.length);
    if (boundary && boundary !== ">" && boundary !== "/" && boundary !== " " && boundary !== "\t" && boundary !== "\n" && boundary !== "\r") {
      cursor = start + needle.length;
      continue;
    }

    const end = html.indexOf(">", start + needle.length);
    if (end < 0) break;
    const attributes = {};
    let position = start + needle.length;

    while (position < end) {
      while (position < end && (html.charAt(position) === " " || html.charAt(position) === "\t" || html.charAt(position) === "\n" || html.charAt(position) === "\r" || html.charAt(position) === "/")) position++;
      const nameStart = position;
      while (position < end && html.charAt(position) !== " " && html.charAt(position) !== "\t" && html.charAt(position) !== "\n" && html.charAt(position) !== "\r" && html.charAt(position) !== "=" && html.charAt(position) !== "/" && html.charAt(position) !== ">") position++;
      if (position === nameStart) { position++; continue; }
      const name = html.slice(nameStart, position).toLowerCase();
      while (position < end && (html.charAt(position) === " " || html.charAt(position) === "\t" || html.charAt(position) === "\n" || html.charAt(position) === "\r")) position++;
      let value = "";
      if (html.charAt(position) === "=") {
        position++;
        while (position < end && (html.charAt(position) === " " || html.charAt(position) === "\t" || html.charAt(position) === "\n" || html.charAt(position) === "\r")) position++;
        const quote = html.charAt(position);
        if (quote === "'" || quote === '"') {
          position++;
          const valueStart = position;
          while (position < end && html.charAt(position) !== quote) position++;
          value = html.slice(valueStart, position);
          if (html.charAt(position) === quote) position++;
        } else {
          const valueStart = position;
          while (position < end && html.charAt(position) !== " " && html.charAt(position) !== "\t" && html.charAt(position) !== "\n" && html.charAt(position) !== "\r") position++;
          value = html.slice(valueStart, position);
        }
      }
      attributes[name] = value;
    }

    tags.push(attributes);
    cursor = end + 1;
  }
  return tags;
}

const actualStyles = extractStartTagAttributes(index, "link")
  .filter((attributes) => (attributes.rel || "").toLowerCase() === "stylesheet" && attributes.href)
  .map((attributes) => attributes.href.replace(/^\.\//, ""));
const actualScripts = extractStartTagAttributes(index, "script")
  .filter((attributes) => attributes.src)
  .map((attributes) => attributes.src.replace(/^\.\//, ""));

compareOrder("CSS stylesheet loading", actualStyles, expectedStyles);
compareOrder("JavaScript loading", actualScripts, expectedScripts);

const coreAssets = readSwArray(sw, "CORE_ASSETS");
const lazyAssets = readSwArray(sw, "LAZY_ASSETS");
const swAssets = [...new Set([...coreAssets, ...lazyAssets])];
let checkedAssets = 0;

for (const url of swAssets) {
  if (url === "./") continue;
  const parsed = safeRepoPath(url);
  if (!parsed) {
    fail("Unsafe or invalid Service Worker asset path: " + url);
    continue;
  }
  if (await checkFile(parsed.relative, "Service Worker asset")) checkedAssets++;
}
if (swAssets.length && !errors.some((item) => item.includes("array in sw.js"))) {
  pass("Service Worker asset paths checked (" + checkedAssets + "/" + swAssets.filter((url) => url !== "./").length + " files)");
}

const cacheVersion = sw.match(/const\s+CACHE\s*=\s*["']quranix-(v\d+\.\d+\.\d+)(?:-r\d+)?["']/)?.[1];
if (!cacheVersion) {
  fail("Could not extract app version from sw.js CACHE.");
} else if (typeof update.app_version !== "string") {
  fail("update.json is missing the app_version field.");
} else if (update.app_version !== cacheVersion.replace(/^v/, "")) {
  fail("Version mismatch: update.json app_version=" + update.app_version + ", sw.js CACHE=" + cacheVersion);
} else {
  pass("update.json app_version matches sw.js CACHE (" + update.app_version + ")");
}

if (errors.length) {
  console.error("\nRepository consistency validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}

console.log("\nRepository consistency validation passed.");
