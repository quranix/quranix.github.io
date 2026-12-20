import { access, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const pass = (message) => console.log("✓ " + message);
const fail = (message) => errors.push(message);
const read = (file) => readFile(path.join(root, file), "utf8");

const expectedStyles = [
  "css/settings.css",
  "css/features.css",
  "css/library.css"
];

const expectedScripts = [
  "quran-data.js",
  "data/topics-dictionary.js",
  "data/district.js",
  "js/error-log.js",
  "js/quran.js",
  "js/quran-reader.js",
  "js/tafsir.js",
  "js/download-manager.js",
  "data/hadith.js",
  "js/tracker.js",
  "js/core.js",
  "js/apps.js",
  "js/library.js",
  "js/features.js",
  "js/cloud-sync.js",
  "js/mushaf.js"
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

function extractTagAttributes(source, wantedTag) {
  const found = [];
  let cursor = 0;
  const isSpace = (char) => char === " " || char === "\\n" || char === "\\r" || char === "\\t" || char === "\\f";
  const isNameChar = (char) => !!char && !isSpace(char) && char !== "/" && char !== ">" && char !== "=";
  while ((cursor = source.indexOf("<", cursor)) !== -1) {
    let pos = cursor + 1;
    if (source[pos] === "!" || source[pos] === "?") {
      const end = source.indexOf(">", pos + 1);
      cursor = end === -1 ? source.length : end + 1;
      continue;
    }
    if (source[pos] === "/") { cursor = pos + 1; continue; }
    while (isSpace(source[pos])) pos++;
    const nameStart = pos;
    while (isNameChar(source[pos])) pos++;
    const tagName = source.slice(nameStart, pos).toLowerCase();
    if (!tagName) { cursor++; continue; }
    const attrs = Object.create(null);
    let quote = "";
    while (pos < source.length) {
      while (isSpace(source[pos]) || source[pos] === "/") pos++;
      if (source[pos] === ">" || pos >= source.length) { if (source[pos] === ">") pos++; break; }
      const attrStart = pos;
      while (isNameChar(source[pos])) pos++;
      if (pos === attrStart) { pos++; continue; }
      const attrName = source.slice(attrStart, pos).toLowerCase();
      while (isSpace(source[pos])) pos++;
      let value = "";
      if (source[pos] === "=") {
        pos++;
        while (isSpace(source[pos])) pos++;
        if (source[pos] === "\\"'" || source[pos] === '"') {
          quote = source[pos++];
          const valueStart = pos;
          while (pos < source.length && source[pos] !== quote) pos++;
          value = source.slice(valueStart, pos);
          if (source[pos] === quote) pos++;
        } else {
          const valueStart = pos;
          while (pos < source.length && !isSpace(source[pos]) && source[pos] !== ">") pos++;
          value = source.slice(valueStart, pos);
        }
      }
      if (!(attrName in attrs)) attrs[attrName] = value;
    }
    if (tagName === wantedTag.toLowerCase()) found.push(attrs);
    cursor = pos;
  }
  return found;
}

const actualStyles = extractTagAttributes(index, "link")
  .filter((attrs) => (attrs.rel || "").toLowerCase().split(/\\s+/).includes("stylesheet") && attrs.href)
  .map((attrs) => attrs.href.replace(/^\\.\\//, ""));
const actualScripts = extractTagAttributes(index, "script")
  .filter((attrs) => attrs.src)
  .map((attrs) => attrs.src.replace(/^\\.\\//, ""));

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
