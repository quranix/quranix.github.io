import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const EDITIONS = ['quran-uthmani', 'bn.bengali'];
const BASE = 'https://api.alquran.cloud/v1/quran/';
const OUT = process.argv[2] || 'snapshots/quran-sources';
const TIMEOUT_MS = 30_000;

function validatePayload(payload, id) {
  if (payload?.code !== 200 || !Array.isArray(payload?.data?.surahs)) {
    throw new Error(`${id}: unexpected AlQuran Cloud response structure`);
  }

  const surahs = payload.data.surahs;
  const ayahs = surahs.reduce((count, surah) => {
    if (!Array.isArray(surah?.ayahs) || surah.ayahs.some(ayah => typeof ayah?.text !== 'string' || !ayah.text.trim())) {
      throw new Error(`${id}: invalid ayah payload in surah ${surah?.number ?? 'unknown'}`);
    }
    return count + surah.ayahs.length;
  }, 0);

  if (surahs.length !== 114 || ayahs !== 6236) {
    throw new Error(`${id}: unexpected size (${surahs.length} surahs, ${ayahs} ayahs)`);
  }
  return { surahs: surahs.length, ayahs };
}

async function writeAtomic(path, content) {
  const temporary = `${path}.tmp`;
  await writeFile(temporary, content);
  await rename(temporary, path);
}

await mkdir(OUT, { recursive: true });
const manifest = {
  schemaVersion: 1,
  provider: 'AlQuran Cloud',
  retrievedAt: new Date().toISOString(),
  editions: []
};

for (const id of EDITIONS) {
  const url = BASE + id;
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${url} -> HTTP ${response.status}`);

  const raw = Buffer.from(await response.arrayBuffer());
  let payload;
  try {
    payload = JSON.parse(raw.toString('utf8'));
  } catch {
    throw new Error(`${id}: upstream response is not valid JSON`);
  }

  const counts = validatePayload(payload, id);
  const file = `${id}.json`;
  await writeAtomic(join(OUT, file), raw);

  manifest.editions.push({
    id,
    url,
    file,
    bytes: raw.length,
    sha256: createHash('sha256').update(raw).digest('hex'),
    ...counts
  });
  console.log(`${id}: captured ${raw.length} bytes, SHA-256 ${manifest.editions.at(-1).sha256}`);
}

await writeAtomic(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Source snapshots saved to ${OUT}. Preserve these files unchanged for repeatable comparisons.`);
