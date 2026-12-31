import { access, cp, copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'www');

const files = [
  'index.html',
  'manifest.json',
  'privacy.html',
  'sw.js',
  'sw-early.js',
  'themes.json',
  'update.json'
];

const folders = [
  'src',
  'data',
  'assets/fonts',
  'assets/icons',
  'assets/images',
  'assets/libs',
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

// Remove Hadith data from Android bundle; keep only the 8 division hero district images
await rm(join(output, 'data', 'hadith'), {
  recursive: true,
  force: true
});

const divisionDistrictImages = new Set([
  'dhaka_lalbagh_fort.webp',
  'chattogram_port.webp',
  'rajshahi_puthia_temple_mango_silk.webp',
  'khulna_sundarbans.webp',
  'barishal.webp',
  'sylhet.webp',
  'rangpur.webp',
  'mymensingh.webp'
]);
for (const name of await readdir(join(output, 'data', 'districts')).catch(() => [])) {
  if (!divisionDistrictImages.has(name)) {
    await rm(join(output, 'data', 'districts', name), { recursive: true, force: true });
  }
}

// Surah intros are only used to generate the public web pages.
await rm(join(output, 'data', 'surah-intros.json'), { force: true });

// Decompress IndoPak SVG frames when compressed sources exist.
// If a plain SVG is already present, keep it unchanged.
for (const name of ['plain', 'star']) {
  const source = join(output, 'assets', 'images', `mushaf-indopak-${name}.svg.gz`);
  const destination = join(output, 'assets', 'images', `mushaf-indopak-${name}.svg`);

  let hasCompressedSource = true;

  try {
    await access(source);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    hasCompressedSource = false;
  }

  if (hasCompressedSource) {
    const compressed = await readFile(source);
    const decompressed = gunzipSync(compressed);

    await writeFile(destination, decompressed);

    // Remove compressed copies to avoid duplicate Android resources
    await rm(source, { force: true });
  } else {
    // Fail clearly only when neither the compressed nor plain SVG exists.
    await access(destination);
  }
}

console.log('Quranix Android web bundle prepared successfully.');
