import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { join } from 'node:path';

const DATA = 'quran-data.js';
const SNAP = process.argv[2] || 'snapshots/quran-sources';
const PAIRS = [
  { key: 'ar', edition: 'quran-uthmani' },
  { key: 'bn', edition: 'bn.bengali' }
];
const MAX_SHOWN = 40;

// Load window.QURAN without a browser
const sandbox = { window: {} };
runInNewContext(await readFile(DATA, 'utf8'), sandbox);
const app = sandbox.window.QURAN;

function firstDiff(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

function snippet(text, at) {
  return text.slice(Math.max(0, at - 10), at + 15);
}

const report = {};
let bad = 0;

for (const { key, edition } of PAIRS) {
  const surahs = JSON.parse(await readFile(join(SNAP, `${edition}.json`), 'utf8')).data.surahs;
  const res = { exact: 0, prefixOnly: 0, nfcOnly: 0, mismatches: [] };

  if (surahs.length !== app[key].length) {
    res.mismatches.push({ ref: '-', note: `surah count ${app[key].length} vs ${surahs.length}` });
  }

  surahs.forEach((s, si) => {
    const local = app[key][si] || [];
    if (s.ayahs.length !== local.length) {
      res.mismatches.push({ ref: `${si + 1}`, note: `ayah count ${local.length} vs ${s.ayahs.length}` });
      return;
    }
    s.ayahs.forEach((a, ai) => {
      const up = a.text;
      const mine = local[ai];
      const head = up.slice(0, up.length - mine.length);
      if (up === mine) {
        res.exact++;
      } else if (up.endsWith(mine) && /\s$/.test(head)) {
        // Upstream prepends the bismillah to the first ayah
        res.prefixOnly++;
      } else if (up.normalize('NFC') === mine.normalize('NFC')) {
        res.nfcOnly++;
      } else {
        const at = firstDiff(up, mine);
        res.mismatches.push({ ref: `${si + 1}:${ai + 1}`, at, upstream: snippet(up, at), app: snippet(mine, at) });
      }
    });
  });

  bad += res.mismatches.length;
  report[key] = res;
  console.log(`${key} vs ${edition}: exact ${res.exact}, bismillah-prefix ${res.prefixOnly}, NFC-only ${res.nfcOnly}, mismatch ${res.mismatches.length}`);
  res.mismatches.slice(0, MAX_SHOWN).forEach((m) => {
    console.log(`  ${m.ref}`, m.note || `@${m.at} upstream[${m.upstream}] app[${m.app}]`);
  });
  if (res.mismatches.length > MAX_SHOWN) console.log(`  ... ${res.mismatches.length - MAX_SHOWN} more in compare-report.json`);
}

await writeFile(join(SNAP, 'compare-report.json'), JSON.stringify(report, null, 2) + '\n');
process.exit(bad ? 1 : 0);
