import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, mkdir, rename, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { runInNewContext } from 'node:vm';

const SNAP = process.argv[2] || 'snapshots/quran-sources';
const OUTPUT = process.argv[3] || join(SNAP, 'generated-quran-data.js');
const DATA = 'data/quran-data.js';
const EDITIONS = [
  { key: 'ar', id: 'quran-uthmani' },
  { key: 'bn', id: 'bn.bengali' }
];

const currentSandbox = { window: {} };
runInNewContext(await readFile(DATA, 'utf8'), currentSandbox);
const current = currentSandbox.window.QURAN;
assert.ok(current && Array.isArray(current.meta) && current.meta.length === 114,
  'Current metadata must contain 114 surahs');
assert.ok(typeof current.info === 'string' && current.info.trim(),
  'Current attribution is required');

const manifest = JSON.parse(await readFile(join(SNAP, 'manifest.json'), 'utf8'));
assert.equal(manifest.schemaVersion, 1, 'Unsupported source manifest schema');
const generated = { info: current.info, meta: current.meta, ar: [], bn: [] };

for (const { key, id } of EDITIONS) {
  const entry = manifest.editions?.find(item => item?.id === id);
  assert.ok(entry, `Manifest missing edition ${id}`);
  assert.equal(entry.file, `${id}.json`, `${id}: unexpected snapshot filename`);
  const raw = await readFile(join(SNAP, entry.file));
  assert.equal(raw.length, entry.bytes, `${id}: snapshot byte count mismatch`);
  assert.equal(createHash('sha256').update(raw).digest('hex'), entry.sha256,
    `${id}: snapshot SHA-256 mismatch`);

  const payload = JSON.parse(raw.toString('utf8'));
  assert.equal(payload?.code, 200, `${id}: invalid source response`);
  const surahs = payload?.data?.surahs;
  assert.ok(Array.isArray(surahs) && surahs.length === 114,
    `${id}: source must contain 114 surahs`);

  let count = 0;
  for (let si = 0; si < 114; si += 1) {
    const sourceSurah = surahs[si];
    const expected = si + 1;
    assert.equal(sourceSurah?.number, expected, `${id}: surah order mismatch at ${expected}`);
    assert.equal(current.meta[si]?.n, expected, `App metadata order mismatch at ${expected}`);
    assert.ok(Array.isArray(sourceSurah.ayahs), `${id}: missing ayahs in surah ${expected}`);
    assert.equal(sourceSurah.ayahs.length, current.meta[si].count,
      `${id}: ayah count mismatch in surah ${expected}`);

    const ayahs = sourceSurah.ayahs.map((ayah, ai) => {
      assert.equal(ayah?.numberInSurah, ai + 1,
        `${id}: ayah order mismatch at ${expected}:${ai + 1}`);
      assert.ok(typeof ayah.text === 'string' && ayah.text.trim(),
        `${id}: blank/invalid text at ${expected}:${ai + 1}`);
      return ayah.text;
    });
    generated[key].push(ayahs);
    count += ayahs.length;
  }
  assert.equal(count, 6236, `${id}: total must be 6,236 ayahs`);
}

const output = 'window.QURAN=' + JSON.stringify(generated) + ';\n';
await mkdir(dirname(OUTPUT), { recursive: true });
const temporary = OUTPUT + '.tmp';
await writeFile(temporary, output, 'utf8');
await rename(temporary, OUTPUT);
console.log(`Generated deterministic snapshot-based candidate: ${OUTPUT}`);
console.log('Source verified: 114 surahs; 6,236 aligned Arabic and Bengali ayahs.');
console.log('Candidate only: review source differences and redistribution permission before replacing app data.');
