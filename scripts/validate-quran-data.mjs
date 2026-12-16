import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../quran-data.js', import.meta.url), 'utf8');
const match = source.match(/window\\.QURAN\\s*=\\s*(\\{[\\s\\S]*\\})\\s*;?\\s*$/);
assert.ok(match, 'Could not locate the window.QURAN JSON payload');

const quran = JSON.parse(match[1]);
assert.ok(quran && typeof quran === 'object', 'Quran payload must be an object');
assert.ok(typeof quran.info === 'string' && quran.info.trim(), 'Quran source attribution is required');
assert.ok(Array.isArray(quran.meta) && quran.meta.length === 114, 'Metadata must contain 114 surahs');
assert.ok(Array.isArray(quran.ar) && quran.ar.length === 114, 'Arabic data must contain 114 surahs');
assert.ok(Array.isArray(quran.bn) && quran.bn.length === 114, 'Bengali data must contain 114 surahs');

let totalAyahs = 0;
for (let i = 0; i < 114; i += 1) {
  const expectedNumber = i + 1;
  const metadata = quran.meta[i];
  const arabic = quran.ar[i];
  const bengali = quran.bn[i];

  assert.equal(metadata?.n, expectedNumber, `Metadata order mismatch at surah ${expectedNumber}`);
  assert.ok(Number.isInteger(metadata.count) && metadata.count > 0, `Invalid metadata ayah count at surah ${expectedNumber}`);
  assert.ok(Array.isArray(arabic), `Arabic ayahs missing at surah ${expectedNumber}`);
  assert.ok(Array.isArray(bengali), `Bengali ayahs missing at surah ${expectedNumber}`);
  assert.equal(arabic.length, metadata.count, `Arabic/metadata ayah count mismatch at surah ${expectedNumber}`);
  assert.equal(bengali.length, metadata.count, `Bengali/metadata ayah count mismatch at surah ${expectedNumber}`);

  for (let j = 0; j < metadata.count; j += 1) {
    assert.ok(typeof arabic[j] === 'string' && arabic[j].trim(), `Blank/invalid Arabic ayah ${expectedNumber}:${j + 1}`);
    assert.ok(typeof bengali[j] === 'string' && bengali[j].trim(), `Blank/invalid Bengali ayah ${expectedNumber}:${j + 1}`);
  }
  totalAyahs += metadata.count;
}

assert.equal(totalAyahs, 6236, 'Total Quran ayah count must be 6,236');
console.log(`Quran data validation passed: 114 surahs, ${totalAyahs} aligned Arabic/Bengali ayahs.`);
