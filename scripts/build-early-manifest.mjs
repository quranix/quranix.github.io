// Builds early.json for Early Access from the lists in sw.js.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const fail = message => { console.error('ERROR: ' + message); process.exit(1); };
const sw = readFileSync('sw.js', 'utf8');

function list(name) {
  const match = sw.match(new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\n\\]);'));
  if (!match) fail(name + ' not found in sw.js');
  return Function('return ' + match[1])();
}
const parts = v => v.split('.').map(Number);
const newer = (a, b) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};

const version = readFileSync('early-version.txt', 'utf8').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) fail('early-version.txt must look like 2.50.1');
const stable = sw.match(/quranix-v(\d+\.\d+\.\d+)/)?.[1];
if (!stable) fail('version not found in sw.js');
if (!newer(version, stable)) fail('early version ' + version + ' must be newer than ' + stable);

const commit = process.env.GITHUB_SHA;
if (!commit) fail('GITHUB_SHA is missing');

const ramzanDataDir = 'data/ramzan-30-asor';
const ramzanDataFiles = readdirSync(ramzanDataDir)
  .filter(name => name.endsWith('.json'))
  .sort();
const expectedRamzanDataFiles = [
  '00-bhumika.json',
  ...Array.from({ length: 30 }, (_, index) => String(index + 1).padStart(2, '0') + '.json'),
  'index.json'
];
if (ramzanDataFiles.length !== expectedRamzanDataFiles.length ||
    ramzanDataFiles.some((name, index) => name !== expectedRamzanDataFiles[index])) {
  fail(ramzanDataDir + ' must contain exactly the 32 expected JSON files');
}

const urls = [...new Set([
  ...list('CORE_ASSETS'),
  ...list('LAZY_ASSETS'),
  ...ramzanDataFiles.map(name => './' + ramzanDataDir + '/' + name)
])].filter(url => url !== './');
const files = urls.map(url => {
  const data = readFileSync(url);
  return { url, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
});

writeFileSync('early.json', JSON.stringify({ version, commit, files }, null, 2) + '\n');
console.log('early.json: v' + version + ', ' + files.length + ' files');
