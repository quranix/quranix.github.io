// update-sizes.mjs
// Recomputes every "bytes" value in update.json using Git's canonical blob size,
// not the Windows working-tree size (which may use CRLF line endings).
// Run it LAST, right before validate:update and push:
//   npm run update:sizes
// It never changes version, changes, platforms or the file list.
import { readFile, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "update.json");

function gitBlobSize(relativePath, absolutePath) {
  // Apply the same clean filters Git uses when committing this path.
  // -w stores the canonical blob in .git/objects; it does not stage or commit it.
  const blob = execFileSync(
    "git",
    ["hash-object", "-w", "--path=" + relativePath, absolutePath],
    { cwd: root, encoding: "utf8" }
  ).trim();

  if (!/^[a-f0-9]{40,64}$/.test(blob)) {
    throw new Error("Git returned an invalid blob ID for " + relativePath);
  }

  const size = Number(execFileSync(
    "git",
    ["cat-file", "-s", blob],
    { cwd: root, encoding: "utf8" }
  ).trim());

  if (!Number.isSafeInteger(size) || size <= 0) {
    throw new Error("Git returned an invalid blob size for " + relativePath);
  }
  return size;
}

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
  if (!file || typeof file.url !== "string" || !/^\.\/[A-Za-z0-9._/-]+$/.test(file.url)) {
    problems.push("Unsafe or invalid url: " + (file && file.url));
    continue;
  }

  const relativePath = file.url.slice(2);
  const segments = relativePath.split("/");
  if (segments.some((part) => !part || part === "." || part === "..")) {
    problems.push("Bad path segment: " + file.url);
    continue;
  }

  const absolutePath = path.resolve(root, ...segments);
  const relativeToRoot = path.relative(root, absolutePath);
  if (!relativeToRoot || relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
    problems.push("Path escapes the repository root: " + file.url);
    continue;
  }

  try {
    const info = await stat(absolutePath);
    if (!info.isFile()) {
      problems.push("Not a file: " + file.url);
      continue;
    }

    const size = gitBlobSize(relativePath, absolutePath);
    if (file.bytes !== size) {
      console.log(\`  \${file.url}: \${file.bytes} -> \${size}\`);
      file.bytes = size;
      changed++;
    }
    total += size;
  } catch (error) {
    problems.push("Could not calculate Git blob size for " + file.url + ": " + error.message);
  }
}

if (problems.length) {
  console.error("✗ update.json was NOT changed:");
  for (const problem of problems) console.error(" - " + problem);
  process.exit(1);
}

if (manifest.size_bytes !== total) {
  console.log(\`  size_bytes: \${manifest.size_bytes} -> \${total}\`);
  manifest.size_bytes = total;
  changed++;
}

if (!changed) {
  console.log("update.json is already up to date with Git blob sizes.");
} else {
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const endsWithNewline = /\r?\n$/.test(raw);
  let out = JSON.stringify(manifest, null, 2).replace(/\n/g, eol);
  if (endsWithNewline) out += eol;
  await writeFile(manifestPath, out, "utf8");
  console.log(\`✓ update.json updated (\${changed} value(s)) using canonical Git blob sizes. Now run: npm run validate:update\`);
}
