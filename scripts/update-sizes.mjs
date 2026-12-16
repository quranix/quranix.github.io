// update-sizes.mjs
// Recomputes every "bytes" value in update.json (and the total "size_bytes")
// from the real files on disk. Run it LAST, right before validate:update and push:
//   npm run update:sizes
// It never changes version, changes, platforms or the file list.
import { readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "update.json");

const raw = await readFile(manifestPath, "utf8");
const manifest = JSON.parse(raw);
if (!Array.isArray(manifest.files)) {
  console.error("✗ update.json has no files array.");
  process.exit(1);
}

let total = 0;
let changed = 0;
const problems = [];

for (const file of manifest.files) {
  if (typeof file.url !== "string" || !/^\.\/[A-Za-z0-9._/-]+$/.test(file.url)) {
    problems.push("Unsafe or invalid url: " + file.url);
    continue;
  }
  const segments = file.url.slice(2).split("/");
  if (segments.some((part) => !part || part === "." || part === "..")) {
    problems.push("Bad path segment: " + file.url);
    continue;
  }
  try {
    const info = await stat(path.resolve(root, ...segments));
    if (!info.isFile()) { problems.push("Not a file: " + file.url); continue; }
    if (file.bytes !== info.size) {
      console.log(`  ${file.url}: ${file.bytes} -> ${info.size}`);
      file.bytes = info.size;
      changed++;
    }
    total += info.size;
  } catch {
    problems.push("File does not exist: " + file.url);
  }
}

if (problems.length) {
  console.error("✗ update.json was NOT changed:");
  for (const problem of problems) console.error(" - " + problem);
  process.exit(1);
}

if (manifest.size_bytes !== total) {
  console.log(`  size_bytes: ${manifest.size_bytes} -> ${total}`);
  manifest.size_bytes = total;
  changed++;
}

if (!changed) {
  console.log("update.json is already up to date.");
} else {
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const endsWithNewline = /\r?\n$/.test(raw);
  let out = JSON.stringify(manifest, null, 2).replace(/\n/g, eol);
  if (endsWithNewline) out += eol;
  await writeFile(manifestPath, out, "utf8");
  console.log(`✓ update.json updated (${changed} value(s)). Now run: npm run validate:update`);
}
