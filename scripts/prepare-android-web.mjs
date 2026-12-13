
import { cp, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'www');

const files = [
  'index.html',
  'quran-data.js',
  'manifest.json',
  'sw.js',
  'themes.json'
];

const folders = [
  'css',
  'js',
  'data',
  'fonts',
  'icons',
  'images',
  'libs',
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const file of files) {
  await copyFile(join(root, file), join(output, file));
}

for (const folder of folders) {
  await cp(join(root, folder), join(output, folder), {
    recursive: true
  });
}

// Bundle only the small audio manifest; the audio files themselves are not included.
await mkdir(join(output, 'audio'), { recursive: true });
await copyFile(
  join(root, 'audio', 'surah-audio-manifest.json'),
  join(output, 'audio', 'surah-audio-manifest.json')
);

// Remove Hadith and district data from Android bundle
await rm(join(output, 'data', 'hadith'), {
  recursive: true,
  force: true
});

await rm(join(output, 'data', 'districts'), {
  recursive: true,
  force: true
});

// Decompress IndoPak SVG frames for offline Android use
for (const name of ['plain', 'star']) {
  const source = join(output, 'images', `mushaf-indopak-${name}.svg.gz`);
  const destination = join(output, 'images', `mushaf-indopak-${name}.svg`);

  const compressed = await readFile(source);
  const decompressed = gunzipSync(compressed);

  await writeFile(destination, decompressed);

  // Remove compressed copies to avoid duplicate Android resources
  await rm(source, { force: true });
}

console.log('Quranix Android web bundle prepared successfully.');
