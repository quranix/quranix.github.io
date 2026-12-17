import { readFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (message) => errors.push(message);
const readText = (relativePath) => readFile(path.join(root, relativePath), "utf8");

const gitBlobSize = (relativePath, absolutePath) => {
  const blob = execFileSync(
    "git",
    ["hash-object", "-w", "--path=" + relativePath, absolutePath],
    { cwd: root, encoding: "utf8" }
  ).trim();
  if (!/^[a-f0-9]{40,64}$/.test(blob)) {
    throw new Error("Git returned an invalid blob ID.");
  }
  const size = Number(execFileSync(
    "git",
    ["cat-file", "-s", blob],
    { cwd: root, encoding: "utf8" }
  ).trim());
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw new Error("Git returned an invalid blob size.");
  }
  return size;
};

let manifest;
let sw;
let html;
let androidGradle;
let androidWorkflow;

try {
  manifest = JSON.parse(await readText("update.json"));
} catch (error) {
  console.error("✗ update.json is missing or invalid JSON:", error.message);
  process.exit(1);
}

try {
  [sw, html, androidGradle, androidWorkflow] = await Promise.all([
    readText("sw.js"),
    readText("index.html"),
    readText("android/app/build.gradle"),
    readText(".github/workflows/verify-android-web-bundle.yml")
  ]);
} catch (error) {
  console.error("✗ Required version source could not be read:", error.message);
  process.exit(1);
}

if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
  console.error("Update manifest validation failed: manifest root must be a JSON object.");
  process.exit(1);
}
if (manifest.manifest_version !== 2) fail("manifest_version must be 2.");
if (typeof manifest.version !== "string" || !/^v\d+\.\d+\.\d+$/.test(manifest.version)) {
  fail("version must use the vMAJOR.MINOR.PATCH format.");
}
if (!Array.isArray(manifest.changes) || !manifest.changes.every((item) => typeof item === "string" && item.trim())) {
  fail("changes must be an array of non-empty strings.");
}
if (!Array.isArray(manifest.files) || manifest.files.length === 0) {
  fail("files must be a non-empty array.");
}
if (!Number.isSafeInteger(manifest.size_bytes) || manifest.size_bytes <= 0) {
  fail("size_bytes must be a positive safe integer.");
}
if (!manifest.platforms || typeof manifest.platforms !== "object" || Array.isArray(manifest.platforms)) {
  fail("platforms must be an object.");
} else {
  const requiredPlatforms = {
    browser: { update_mode: "automatic" },
    pwa: { update_mode: "manual" },
    android: { update_mode: "apk", delivery: "separate_apk" }
  };
  for (const [name, required] of Object.entries(requiredPlatforms)) {
    const platform = manifest.platforms[name];
    if (!platform || typeof platform !== "object" || Array.isArray(platform)) {
      fail("platforms." + name + " must be an object.");
      continue;
    }
    for (const [key, value] of Object.entries(required)) {
      if (platform[key] !== value) fail("platforms." + name + "." + key + " must be \"" + value + "\".");
    }
  }
  const android = manifest.platforms.android;
  if (android) {
    if (android.package_name !== "com.dipu.quranix") fail("platforms.android.package_name must be com.dipu.quranix.");
    if (android.version !== manifest.version.replace(/^v/, "")) fail("platforms.android.version must match manifest.version.");
    if (!Number.isSafeInteger(android.version_code) || android.version_code <= 0) fail("platforms.android.version_code must be a positive integer.");
    try {
      const url = new URL(android.download_url);
      if (url.protocol !== "https:" || url.hostname !== "github.com" ||
          url.pathname !== "/quranix/quranix.github.io/releases/latest") {
        fail("platforms.android.download_url must point to the Quranix GitHub Releases page.");
      }
    } catch {
      fail("platforms.android.download_url must be a valid HTTPS URL.");
    }
    if (android.size_bytes !== null && (!Number.isSafeInteger(android.size_bytes) || android.size_bytes <= 0)) {
      fail("platforms.android.size_bytes must be null or a positive integer.");
    }
    if (android.sha256 !== null && (typeof android.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(android.sha256))) {
      fail("platforms.android.sha256 must be null or a 64-character SHA-256 hex string.");
    }
  }
}

const htmlVersion = html.match(/<meta\s+name=["']qx-app-version["']\s+content=["']([^"']+)["']/i)?.[1];
const swVersion = sw.match(/const\s+CACHE\s*=\s*["']quranix-(v\d+\.\d+\.\d+)["']/)?.[1];

if (manifest.version && htmlVersion !== manifest.version) {
  fail(`index.html version mismatch: manifest=${manifest.version}, index=${htmlVersion || "not found"}.`);
}
if (manifest.version && swVersion !== manifest.version) {
  fail(`Service Worker cache version mismatch: manifest=${manifest.version}, sw=${swVersion || "not found"}.`);
}

const androidVersionName = androidGradle.match(/versionName\s+["']([^"']+)["']/)?.[1];
const androidVersionCodeText = androidGradle.match(/versionCode\s+(\d+)/)?.[1];
const androidVersionCode = Number(androidVersionCodeText);
const artifactName = androidWorkflow.match(/name:\s*Quranix-Android-APK-(v\d+\.\d+\.\d+)/)?.[1];

if (manifest.version && androidVersionName !== manifest.version.slice(1)) {
  fail(`Android versionName mismatch: manifest=${manifest.version.slice(1)}, build.gradle=${androidVersionName || "not found"}.`);
}
if (!Number.isSafeInteger(androidVersionCode) || androidVersionCode <= 0) {
  fail("Android versionCode must be a positive integer.");
}
if (manifest.platforms && manifest.platforms.android &&
    manifest.platforms.android.version_code !== androidVersionCode) {
  fail("Android version_code mismatch: manifest=" + manifest.platforms.android.version_code + ", build.gradle=" + androidVersionCode + ".");
}
// The normal source-check workflow intentionally skips APK creation. Validate an
// artifact label only when that workflow actually declares an APK artifact step.
const hasApkArtifactStep = /Build debug APK|upload-artifact/i.test(androidWorkflow);
if (hasApkArtifactStep && manifest.version && artifactName !== manifest.version) {
  fail(`Android artifact label mismatch: manifest=${manifest.version}, workflow=${artifactName || "not found"}.`);
}

const coreMatch = sw.match(/const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
if (!coreMatch) {
  fail("CORE_ASSETS array could not be found in sw.js.");
}

const coreAssets = coreMatch
  ? [...coreMatch[1].matchAll(/["']([^"']+)["']/g)].map((match) => match[1]).filter((url) => url !== "./")
  : [];

const seen = new Set();
let calculatedTotal = 0;
const files = Array.isArray(manifest.files) ? manifest.files : [];

for (const [index, file] of files.entries()) {
  const label = `files[${index}]`;
  if (!file || typeof file !== "object" || Array.isArray(file)) {
    fail(`${label} must be an object.`);
    continue;
  }

  if (typeof file.url !== "string" || !/^\.\/[A-Za-z0-9._/-]+$/.test(file.url)) {
    fail(`${label}.url must be a safe app-relative path beginning with ./.`);
    continue;
  }

  const relativePath = file.url.slice(2);
  const segments = relativePath.split("/");
  if (!relativePath || segments.some((part) => !part || part === "." || part === "..")) {
    fail(`${label}.url contains an empty or traversal path segment: ${file.url}.`);
    continue;
  }

  if (seen.has(file.url)) {
    fail(`Duplicate manifest path: ${file.url}.`);
    continue;
  }
  seen.add(file.url);

  if (!Number.isSafeInteger(file.bytes) || file.bytes <= 0) {
    fail(`${label}.bytes must be a positive safe integer: ${file.url}.`);
    continue;
  }
  calculatedTotal += file.bytes;

  const absolutePath = path.resolve(root, ...segments);
  const relativeToRoot = path.relative(root, absolutePath);
  if (!relativeToRoot || relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)) {
    fail(`Path escapes the repository root: ${file.url}.`);
    continue;
  }

  try {
    const info = await stat(absolutePath);
    if (!info.isFile()) {
      fail(`Manifest path is not a file: ${file.url}.`);
    } else {
      const actualSize = gitBlobSize(relativePath, absolutePath);
      if (actualSize !== file.bytes) {
        fail(`Git blob size mismatch for ${file.url}: manifest=${file.bytes}, actual=${actualSize}.`);
      }
    }
  } catch (error) {
    fail(`Manifest file is missing or its Git blob size could not be read: ${file.url} (${error.message}).`);
  }
}

for (const asset of coreAssets) {
  if (!seen.has(asset)) fail(`CORE_ASSETS entry is missing from update.json: ${asset}.`);
}

if (Number.isSafeInteger(manifest.size_bytes) && manifest.size_bytes !== calculatedTotal) {
  fail(`size_bytes mismatch: manifest=${manifest.size_bytes}, calculated=${calculatedTotal}.`);
}

if (errors.length) {
  console.error("Update manifest validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}

console.log("Update manifest validation passed.");
console.log(`Version: ${manifest.version}`);
console.log(`Files checked: ${files.length}`);
console.log(`Core assets checked: ${coreAssets.length}`);
console.log(`Total download size: ${calculatedTotal.toLocaleString("en-US")} bytes`);
