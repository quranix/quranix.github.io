// Builds the static surah pages for search engines: surah/N-slug.html, surah/index.html, surah/surah.css, sitemap.xml.
// Usage: node scripts/generate-surah-pages.mjs [--only=1,2] [--out=DIR]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://quranix.github.io';
const IMAGE = SITE + '/assets/icons/icon-512x512.png';
const LONG_SURAH = 100; // longer surahs show only the first PREVIEW ayahs
const PREVIEW = 10;
// Page title. Turn this on only after the Bengali translation is cleared for publishing (roadmap Task 2).
const TITLE_WITH_MEANING = false;
const titleFor = bn => (TITLE_WITH_MEANING ? `সূরা ${bn} বাংলা অর্থ` : `সূরা ${bn}`) + ' | Quranix বাংলা কুরআন';

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const OUT = args.out ? path.resolve(args.out) : ROOT;
const only = args.only ? args.only.split(',').map(Number) : null;
// --drafts: preview unapproved intros (the "draft" field) with their sources; never use it for publishing.
const DRAFTS = 'drafts' in args;

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'quran-data.js'), 'utf8'), sandbox);
const Q = sandbox.window.QURAN;
const intros = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'surah-intros.json'), 'utf8'));
if (!Q || Q.meta.length !== 114 || Q.ar.length !== 114) throw new Error('quran-data.js: expected 114 surahs');
// Page file name: surah number + slug (slug is stored in surah-intros.json; never change it after publishing).
const slugs = Q.meta.map((_, i) => intros[i + 1] && intros[i + 1].slug);
if (slugs.some(s => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s || '')) || new Set(slugs).size !== 114) throw new Error('surah-intros.json: every surah needs a unique slug (a-z, 0-9, hyphen)');
const pageFile = n => `${n}-${slugs[n - 1]}.html`;
const BASMALA = Q.ar[0][0]; // surah 1 ayah 1 is the basmala itself

const bnDigits = s => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const arDigits = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TYPE = { Meccan: 'মাক্কী', Medinan: 'মাদানী' };

function info(n) {
  const m = Q.meta[n - 1];
  const bn = intros[n] && intros[n].bn;
  if (!bn) throw new Error('missing Bengali name for surah ' + n);
  const juz = Q.juz[n - 1];
  const j1 = Math.min(...juz), j2 = Math.max(...juz);
  const juzText = j1 === j2 ? 'পারা ' + bnDigits(j1) : 'পারা ' + bnDigits(j1) + '–' + bnDigits(j2);
  const type = TYPE[m.type];
  if (!type) throw new Error('unknown revelation type for surah ' + n);
  const own = intros[n].intro || (DRAFTS ? intros[n].draft : '');
  const sources = own && Array.isArray(intros[n].sources) ? intros[n].sources : [];
  const intro = own || `সূরা ${bn} কুরআনের ${bnDigits(n)} নম্বর সূরা। এটি ${type} সূরা, মোট আয়াত ${bnDigits(m.count)}টি, ${juzText}।`;
  return { n, bn, ar: m.name, en: intros[n].en || m.en, tr: m.tr, count: m.count, type, juzText, intro, sources, own: !!own };
}

const plain = t => t.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\u0671/g, '\u0627');

function ayahs(n) {
  const list = Q.ar[n - 1].slice();
  if (list.length !== Q.meta[n - 1].count) throw new Error('ayah count mismatch in surah ' + n);
  const hasBasmala = n !== 1 && n !== 9;
  if (hasBasmala) {
    // Compare without diacritics: surahs 95 and 97 spell the basmala with an extra mark in the source data.
    const words = list[0].split(' ');
    if (plain(words.slice(0, 4).join(' ')) !== plain(BASMALA)) throw new Error('basmala prefix not found in surah ' + n);
    list[0] = words.slice(4).join(' ');
  }
  return { list, hasBasmala };
}

function cut(text, max) {
  if (text.length <= max) return text;
  const t = text.slice(0, max - 1);
  return t.slice(0, t.lastIndexOf(' ')) + '…';
}

function head({ title, desc, ogDesc, canon, extra }) {
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${canon}">
<meta name="theme-color" content="#0F766E">
<link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<meta property="og:site_name" content="Quranix">
<meta property="og:locale" content="bn_BD">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${IMAGE}">
<meta property="og:image:alt" content="Quranix বাংলা কুরআন অ্যাপ">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(ogDesc)}">
<meta name="twitter:image" content="${IMAGE}">
<meta name="twitter:image:alt" content="Quranix বাংলা কুরআন অ্যাপ">
<link rel="stylesheet" href="/surah/surah.css">
<script type="application/ld+json">
${JSON.stringify(extra, null, 2)}
</script>
</head>
`;
}

const TOP = '<header class="top"><a href="/"><img src="/assets/icons/icon-192x192.png" alt="" width="32" height="32"><span>Quranix বাংলা কুরআন</span></a></header>';

function crumbs(items) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: c[1] })) };
}

function sourcesHtml(list) {
  if (!list.length) return '';
  const items = list.map(x => {
    if (!x.text) throw new Error('source without text');
    if (x.url && !/^https:\/\//.test(x.url)) throw new Error('source url must be https: ' + x.url);
    return `      <li>${x.url ? `<a href="${esc(x.url)}" rel="noopener">${esc(x.text)}</a>` : esc(x.text)}</li>`;
  }).join('\n');
  return `
  <section class="card refs" aria-label="সূত্র">
    <h2>সূত্র</h2>
    <ul class="sources">
${items}
    </ul>
  </section>`;
}

function pageHtml(n) {
  const s = info(n);
  const { list, hasBasmala } = ayahs(n);
  const preview = s.count > LONG_SURAH;
  const shown = preview ? list.slice(0, PREVIEW) : list;
  const canon = `${SITE}/surah/${pageFile(n)}`;
  const title = titleFor(s.bn);
  const desc = cut(`সূরা ${s.bn} (${s.en}) সম্পর্কে জানুন। আরবি পাঠ ও পরিচিতি দেখুন, আর বাংলা অর্থ, শব্দে শব্দে অর্থ, তাজভিদ, তাফসির ও অডিওসহ Quranix অ্যাপে পড়ুন।`, 160);
  const ogDesc = `বাংলা অর্থ, শব্দে শব্দে অর্থ, তাজভিদ, তাফসির ও অডিওসহ সূরা ${s.bn} পড়ুন Quranix অ্যাপে।`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    crumbs([['Quranix', SITE + '/'], ['সূরা তালিকা', SITE + '/surah/'], ['সূরা ' + s.bn, canon]]),
    { '@type': 'WebPage', '@id': canon + '#webpage', url: canon, name: title, alternateName: 'Surah ' + s.en, description: desc, inLanguage: 'bn', isPartOf: { '@id': SITE + '/#website' } }
  ] };
  const text = shown.map((a, i) => `${a} <span class="no">\uFD3F${arDigits(i + 1)}\uFD3E</span>`).join(' ');
  const prev = n > 1 ? `<a href="/surah/${pageFile(n - 1)}" rel="prev">← সূরা ${esc(info(n - 1).bn)}</a>` : '<span></span>';
  const next = n < 114 ? `<a href="/surah/${pageFile(n + 1)}" rel="next">সূরা ${esc(info(n + 1).bn)} →</a>` : '<span></span>';
  return head({ title, desc, ogDesc, canon, extra: ld }) + `<body>
<main>
  ${TOP}
  <nav class="crumbs" aria-label="breadcrumb"><a href="/">Quranix</a> › <a href="/surah/">সূরা তালিকা</a> › <span>সূরা ${esc(s.bn)}</span></nav>
  <section class="card">
    <p class="eyebrow">Quranix বাংলা কুরআন</p>
    <h1>সূরা ${esc(s.bn)}</h1>
    <p class="arabic" lang="ar" dir="rtl">${esc(s.ar)}</p>
    <p class="meta">সূরা ${bnDigits(n)} · ${s.type} · ${bnDigits(s.count)} আয়াত · ${s.juzText} · <span lang="en">Surah ${esc(s.en)}</span></p>
    <p class="intro">${esc(s.intro)}</p>
  </section>
  <section class="card text" aria-label="আরবি পাঠ">
    <h2>আরবি পাঠ</h2>${hasBasmala ? `
    <p class="basmala" lang="ar" dir="rtl">${BASMALA}</p>` : ''}
    <p class="ayahs" lang="ar" dir="rtl">${text}</p>${preview ? `
    <p class="more">সূরাটি দীর্ঘ, এখানে প্রথম ${bnDigits(PREVIEW)}টি আয়াত দেখানো হলো। পুরো সূরা অ্যাপে পড়ুন।</p>` : ''}
    <h2 class="sub">অ্যাপে যা পাবেন</h2>
    <ul class="features">
      <li>সূরা ${esc(s.bn)}-এর বাংলা অর্থ</li>
      <li>শব্দে শব্দে অর্থ ও তাজভিদ</li>
      <li>তাফসির ও তেলাওয়াতের অডিও</li>
      <li>হিফজের জন্য আয়াত ধরে ধরে পড়া</li>
    </ul>
    <a class="button" href="/?surah=${n}">Quranix অ্যাপে সূরা ${esc(s.bn)} পড়ুন</a>
  </section>${sourcesHtml(s.sources)}
  <nav class="pager" aria-label="সূরা নেভিগেশন">${prev}<a href="/surah/">সব সূরা</a>${next}</nav>
  <footer>আরবি পাঠ: quran-uthmani, <a href="https://alquran.cloud">alquran.cloud</a> · <a href="/">Quranix বাংলা কুরআন</a></footer>
</main>
</body>
</html>
`;
}

function indexHtml() {
  const canon = SITE + '/surah/';
  const title = 'সব সূরার তালিকা (১১৪ সূরা) | Quranix বাংলা কুরআন';
  const desc = 'কুরআনের ১১৪টি সূরার তালিকা: আরবি নাম, আয়াত সংখ্যা, মাক্কী/মাদানী। প্রতিটি সূরা Quranix অ্যাপে বাংলা অর্থসহ পড়ুন।';
  const ld = { '@context': 'https://schema.org', '@graph': [
    crumbs([['Quranix', SITE + '/'], ['সূরা তালিকা', canon]]),
    { '@type': 'CollectionPage', '@id': canon + '#webpage', url: canon, name: title, description: desc, inLanguage: 'bn', isPartOf: { '@id': SITE + '/#website' } }
  ] };
  const rows = Q.meta.map((_, i) => {
    const s = info(i + 1);
    return `    <li><a href="/surah/${pageFile(s.n)}"><span class="num">${bnDigits(s.n)}</span><span class="name">${esc(s.bn)}</span><span class="info">${s.type} · ${bnDigits(s.count)} আয়াত</span></a></li>`;
  }).join('\n');
  return head({ title, desc, ogDesc: desc, canon, extra: ld }) + `<body>
<main>
  ${TOP}
  <nav class="crumbs" aria-label="breadcrumb"><a href="/">Quranix</a> › <span>সূরা তালিকা</span></nav>
  <section class="card">
    <p class="eyebrow">Quranix বাংলা কুরআন</p>
    <h1>সব সূরার তালিকা</h1>
    <p class="intro">কুরআনের ১১৪টি সূরা। যেকোনো সূরা বেছে নিন, তারপর অ্যাপে বাংলা অর্থ, তাফসির ও অডিওসহ পড়ুন।</p>
  </section>
  <ol class="list">
${rows}
  </ol>
  <footer><a href="/">Quranix বাংলা কুরআন</a></footer>
</main>
</body>
</html>
`;
}

const CSS = `* { box-sizing: border-box; }
:root { --bg: #f4f8f6; --fg: #17352e; --card: #ffffff; --line: #dcebe4; --muted: #55706a; --accent: #0f766e; --gold: #8a6d2f; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #0f1d1b; --fg: #e3efeb; --card: #162826; --line: #25403b; --muted: #9db8b1; --accent: #5fc3b6; --gold: #d3b46a; }
}
body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: var(--bg); color: var(--fg); }
main { max-width: 680px; margin: 0 auto; padding: 24px 20px 48px; }
.top { margin: 0 0 12px; }
.top a { display: inline-flex; align-items: center; gap: 10px; color: var(--fg); font-size: 18px; font-weight: 700; text-decoration: none; }
.top img { border-radius: 9px; }
a:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }
.sub { margin: 28px 0 10px; font-size: 18px; color: var(--fg); }
.features { margin: 0 auto; padding-left: 22px; max-width: 360px; text-align: left; line-height: 1.9; }
.sources { margin: 0; padding-left: 22px; text-align: left; line-height: 1.9; font-size: 15px; }
.crumbs { margin: 0 0 14px; font-size: 14px; color: var(--muted); }
.crumbs a, footer a, .pager a { color: var(--accent); }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 28px 24px; margin-bottom: 16px; text-align: center; }
.eyebrow { margin: 0 0 8px; color: var(--gold); font-size: 14px; font-weight: 600; }
h1 { margin: 0; font-size: 32px; line-height: 1.3; }
h2 { margin: 0 0 16px; font-size: 18px; color: var(--muted); }
.arabic { margin: 12px 0 0; font-size: 28px; color: var(--accent); }
.meta { margin: 16px 0 0; color: var(--muted); font-size: 15px; }
.intro { margin: 20px auto 0; max-width: 520px; line-height: 1.8; font-size: 16px; }
.basmala { margin: 0 0 12px; font-size: 24px; line-height: 2; color: var(--accent); }
.ayahs { margin: 0; font-size: 26px; line-height: 2.3; text-align: justify; }
.no { color: var(--gold); font-size: 18px; white-space: nowrap; }
.more, .note { margin: 16px 0 0; color: var(--muted); font-size: 14px; line-height: 1.7; }
.button { display: inline-block; margin-top: 24px; padding: 13px 26px; border-radius: 999px; background: var(--accent); color: #ffffff; font-weight: 700; text-decoration: none; }
.pager { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; }
.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.list a { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; color: var(--fg); text-decoration: none; }
.list .num { min-width: 32px; color: var(--gold); font-weight: 700; }
.list .name { flex: 1; font-weight: 600; }
.list .info { color: var(--muted); font-size: 13px; }
footer { margin-top: 20px; text-align: center; color: var(--muted); font-size: 14px; }
`;

function sitemap() {
  const urls = [SITE + '/', SITE + '/surah/', ...Q.meta.map((_, i) => `${SITE}/surah/${pageFile(i + 1)}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${urls[0]}</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
${urls.slice(1).map(u => `  <url>\n    <loc>${u}</loc>\n  </url>`).join('\n')}
</urlset>
`;
}

function write(rel, content) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

const numbers = only || Q.meta.map((_, i) => i + 1);
numbers.forEach(n => write(`surah/${pageFile(n)}`, pageHtml(n)));
write('surah/surah.css', CSS);
if (!only) {
  write('surah/index.html', indexHtml());
  write('sitemap.xml', sitemap());
}
if (!DRAFTS) {
  const noSource = numbers.filter(n => intros[n].intro && !(Array.isArray(intros[n].sources) && intros[n].sources.length));
  if (noSource.length) console.warn('Intro without sources (surah): ' + noSource.join(', '));
}
console.log(`Generated ${numbers.length} surah page(s)${only ? '' : ' + index + sitemap'} in ${OUT}`);
