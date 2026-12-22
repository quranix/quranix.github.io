import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { join } from 'node:path';

const DATA = 'data/quran-data.js';
const SNAP = process.argv[2] || 'snapshots/quran-sources';
const PAIRS = [
  { key: 'ar', edition: 'quran-uthmani', url: 'https://api.alquran.cloud/v1/quran/quran-uthmani' },
  { key: 'bn', edition: 'bn.bengali', url: 'https://api.alquran.cloud/v1/quran/bn.bengali' }
];
const MAX_SHOWN = 100;

const sandbox = { window: {} };
runInNewContext(await readFile(DATA, 'utf8'), sandbox);
const app = sandbox.window.QURAN;
assert.ok(app && Array.isArray(app.ar) && Array.isArray(app.bn), 'quran-data.js must expose Arabic and Bengali arrays');
assert.ok(Array.isArray(app.meta) && app.meta.length === 114, 'quran-data.js must expose 114 surah metadata entries');

const manifest = JSON.parse(await readFile(join(SNAP, 'manifest.json'), 'utf8'));
assert.equal(manifest.schemaVersion, 1, 'Unsupported Quran source manifest schema');
assert.ok(Number.isFinite(Date.parse(manifest.retrievedAt)), 'Manifest retrieval timestamp is missing or invalid');
assert.ok(Array.isArray(manifest.editions), 'Manifest editions must be an array');

function firstDiff(a, b) {
  const left = [...a];
  const right = [...b];
  let i = 0;
  while (i < left.length && i < right.length && left[i] === right[i]) i++;
  return i;
}

function codePointLabel(value, index) {
  const point = [...value][index];
  return point === undefined ? 'EOF' : 'U+' + point.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
}

const report = {
  schemaVersion: 1,
  sourceRetrievedAt: manifest.retrievedAt,
  checkedAt: new Date().toISOString(),
  editions: {}
};
let bad = 0;

for (const { key, edition, url } of PAIRS) {
  const entry = manifest.editions.find(item => item?.id === edition);
  assert.ok(entry, `Manifest is missing edition ${edition}`);
  assert.equal(entry.url, url, `${edition}: unexpected source URL`);
  assert.equal(entry.file, `${edition}.json`, `${edition}: unexpected snapshot filename`);

  const raw = await readFile(join(SNAP, entry.file));
  assert.equal(raw.length, entry.bytes, `${edition}: snapshot byte count does not match manifest`);
  const sha256 = createHash('sha256').update(raw).digest('hex');
  assert.equal(sha256, entry.sha256, `${edition}: snapshot SHA-256 does not match manifest`);

  const payload = JSON.parse(raw.toString('utf8'));
  assert.equal(payload?.code, 200, `${edition}: upstream response code is not 200`);
  const surahs = payload?.data?.surahs;
  assert.ok(Array.isArray(surahs), `${edition}: snapshot has no surah array`);
  const sourceAyahCount = surahs.reduce((count, surah) => count + (Array.isArray(surah?.ayahs) ? surah.ayahs.length : 0), 0);
  assert.equal(surahs.length, 114, `${edition}: source must contain 114 surahs`);
  assert.equal(sourceAyahCount, 6236, `${edition}: source must contain 6,236 ayahs`);
  assert.equal(entry.surahs, 114, `${edition}: manifest surah count is incorrect`);
  assert.equal(entry.ayahs, 6236, `${edition}: manifest ayah count is incorrect`);

  const localSurahs = app[key];
  const result = { exact: 0, prefixOnly: 0, nfcOnly: 0, whitespaceOnly: 0, mismatches: [] };
  if (surahs.length !== localSurahs.length) {
    result.mismatches.push({ ref: '-', note: `surah count ${localSurahs.length} vs ${surahs.length}` });
  }

  const sharedSurahCount = Math.min(surahs.length, localSurahs.length);
  for (let si = 0; si < sharedSurahCount; si += 1) {
    const sourceSurah = surahs[si];
    const sourceAyahs = sourceSurah.ayahs;
    const localAyahs = localSurahs[si];
    if (sourceSurah.number !== si + 1 || app.meta[si]?.n !== si + 1) {
      result.mismatches.push({ ref: `${si + 1}`, note: `surah order mismatch (source ${sourceSurah.number}, app ${app.meta[si]?.n})` });
    }
    if (app.meta[si]?.count !== sourceAyahs.length) {
      result.mismatches.push({ ref: `${si + 1}`, note: `metadata ayah count ${app.meta[si]?.count} vs source ${sourceAyahs.length}` });
    }
    if (!Array.isArray(localAyahs) || sourceAyahs.length !== localAyahs.length) {
      result.mismatches.push({
        ref: `${si + 1}`,
        note: `ayah count ${Array.isArray(localAyahs) ? localAyahs.length : 'invalid'} vs ${sourceAyahs.length}`
      });
      continue;
    }

    for (let ai = 0; ai < sourceAyahs.length; ai += 1) {
      const sourceAyah = sourceAyahs[ai];
      const upstream = sourceAyah?.text;
      const local = localAyahs[ai];
      if (sourceAyah?.numberInSurah !== ai + 1) {
        result.mismatches.push({ ref: `${si + 1}:${ai + 1}`, note: `source ayah order mismatch (${sourceAyah?.numberInSurah})` });
        continue;
      }
      if (typeof upstream !== 'string' || typeof local !== 'string') {
        result.mismatches.push({ ref: `${si + 1}:${ai + 1}`, note: 'non-string ayah text' });
      } else if (upstream === local) {
        result.exact += 1;
      } else if (
        key === 'ar' &&
        ai === 0 &&
        si !== 0 &&
        si !== 8 &&
        upstream.endsWith(local) &&
        /^بِسْمِ/.test(upstream.slice(0, upstream.length - local.length).trim())
      ) {
        // AlQuran Cloud prepends basmala to the first ayah of most surahs.
        result.prefixOnly += 1;
      } else if (upstream.normalize('NFC') === local.normalize('NFC')) {
        result.nfcOnly += 1;
      } else if (upstream.replace(/\s+/g, ' ').trim() === local.replace(/\s+/g, ' ').trim()) {
        result.whitespaceOnly += 1;
      } else {
        const at = firstDiff(upstream, local);
        result.mismatches.push({
          ref: `${si + 1}:${ai + 1}`,
          atCodePoint: at,
          upstreamLength: [...upstream].length,
          appLength: [...local].length,
          upstreamCodePoint: codePointLabel(upstream, at),
          appCodePoint: codePointLabel(local, at)
        });
      }
    }
  }

  bad += result.mismatches.length;
  report.editions[key] = {
    edition,
    snapshotSha256: sha256,
    snapshotBytes: raw.length,
    sourceAyahs: sourceAyahCount,
    ...result
  };
  console.log(`${key} vs ${edition}: exact ${result.exact}, first-ayah basmala-prefix ${result.prefixOnly}, NFC-only ${result.nfcOnly}, whitespace-only ${result.whitespaceOnly}, mismatch ${result.mismatches.length}`);
  result.mismatches.slice(0, MAX_SHOWN).forEach(item => {
    console.log(`  ${item.ref}`, item.note || `at cp ${item.atCodePoint}: upstream ${item.upstreamCodePoint} / app ${item.appCodePoint}; lengths ${item.upstreamLength}/${item.appLength}`);
  });
  if (result.mismatches.length > MAX_SHOWN) {
    console.log(`  ... ${result.mismatches.length - MAX_SHOWN} more in compare-report.json`);
  }
}

await writeFile(join(SNAP, 'compare-report.json'), JSON.stringify(report, null, 2) + '\n');
if (bad > 0) process.exitCode = 1;
