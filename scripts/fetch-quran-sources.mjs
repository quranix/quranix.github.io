import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Upstream editions to snapshot
const EDITIONS = ['quran-uthmani', 'bn.bengali'];
const BASE = 'https://api.alquran.cloud/v1/quran/';
const OUT = process.argv[2] || 'snapshots/quran-sources';

await mkdir(OUT, { recursive: true });
const manifest = { retrievedAt: new Date().toISOString(), editions: [] };

for (const id of EDITIONS) {
  const url = BASE + id;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);

  // Keep raw bytes so the hash matches the unmodified upstream response
  const raw = Buffer.from(await res.arrayBuffer());
  const surahs = JSON.parse(raw.toString('utf8')).data.surahs;
  const ayahs = surahs.reduce((n, s) => n + s.ayahs.length, 0);
  if (surahs.length !== 114 || ayahs !== 6236) {
    throw new Error(`${id}: unexpected size (${surahs.length} surahs, ${ayahs} ayahs)`);
  }

  const file = `${id}.json`;
  await writeFile(join(OUT, file), raw);
  manifest.editions.push({
    id,
    url,
    file,
    bytes: raw.length,
    sha256: createHash('sha256').update(raw).digest('hex'),
    surahs: surahs.length,
    ayahs
  });
  console.log(`${id}: ok, ${raw.length} bytes`);
}

await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Saved to ${OUT}`);
