# Quranix | বাংলা কুরআন

Quranix একটি বাংলা-কেন্দ্রিক কুরআন ও ইসলামি জীবনযাপনের Progressive Web App (PWA)। এর লক্ষ্য হলো কুরআন পড়া, অনুবাদ বোঝা, তিলাওয়াত শোনা এবং দৈনন্দিন ইবাদত-সম্পর্কিত প্রয়োজনীয় টুল একই জায়গায় দেওয়া।

- **Live app:** https://quranix.github.io/
- **Implementation roadmap:** [docs/IMPLEMENTATION-ROADMAP.md](docs/IMPLEMENTATION-ROADMAP.md)

> **Offline status:** প্রকল্পটি offline-first হিসেবে তৈরি হচ্ছে। তবে offline install/cache পুরোপুরি ঠিক আছে—এমন নিশ্চয়তা এই README দিচ্ছে না। নিচের “বর্তমান maintenance note” অংশে source-loading ও Service Worker-এর একটি অমীমাংসিত অসামঞ্জস্য উল্লেখ করা হয়েছে।

## প্রধান বিভাগ ও সুবিধা

- **কুরআন:** সূরা ও পারা ব্রাউজ, আয়াত পড়া, অনুবাদ, তাফসির-সংক্রান্ত সুবিধা, শব্দে-শব্দে অর্থ, তাজউইদ ও হিফজ-সহায়ক ফিচার।
- **তিলাওয়াত:** কুরআন অডিও এবং offline audio-সংক্রান্ত সুবিধা।
- **দোয়া ও তাসবিহ:** দোয়া ব্রাউজ এবং তাসবিহ গণনা।
- **নামাজ:** নামাজের সময়, কিবলা ও নামাজ শেখার সহায়ক অংশ।
- **অন্যান্য:** হাদিস, ৯৯ নাম, হিজরি/রমজান-সংক্রান্ত সুবিধা, ট্র্যাকার, খতম পরিকল্পনা, নোট, বুকমার্ক ও ব্যাকআপ।

ফিচারের উপস্থিতি ও আচরণ source code-এর বর্তমান অবস্থার ওপর নির্ভরশীল; এই তালিকা কোনো নির্দিষ্ট browser/device test পাসের দাবি নয়।

## Repository structure

বর্তমান main branch-এ প্রধান দায়িত্বগুলো এভাবে ভাগ করা:

| Path | দায়িত্ব |
|---|---|
| `index.html` | App shell, HTML markup, navigation/container এবং CSS/JavaScript loading declarations |
| `quran-data.js` | মূল কুরআন dataset |
| `themes.json` | Theme definitions ও palette data |
| `manifest.json` | PWA নাম, display ও install metadata |
| `sw.js` | Service Worker, asset cache, offline request handling ও audio cache |
| `css/settings.css` | Font/theme foundation, shared UI এবং settings-সম্পর্কিত styling |
| `css/features.css` | Feature/tool UI ও সংশ্লিষ্ট styling |
| `js/quran.js` | Merged Quran UI layer: reader, cards, Quran pages এবং সংশ্লিষ্ট screens |
| `js/core.js` | Shared app core, navigation/dialog logic এবং reusable picker |
| `js/apps.js` | Merged app settings ও feature behavior; বর্তমান script declaration-এ শেষ JavaScript file |
| `data/topics-dictionary.js` | Topics ও dictionary-সংক্রান্ত data |
| `data/district.js` | District/upazila location data এবং district image mapping/helper |
| `data/hadith.js` | Hadith local data/loader |
| `fonts/`, `icons/`, `audio/` | Font, app icon এবং audio assets |

### CSS ও JavaScript loading

বর্তমান `index.html`-এ CSS link order:

1. `css/settings.css`
2. `css/features.css`

বর্তমান script declarations-এর ক্রম:

1. `quran-data.js`
2. `data/topics.js`
3. `data/dictionary.js`
4. `data/district.js`
5. `data/district-images.js`
6. `js/quran-core.js`
7. `js/quran.js`
8. `data/hadith.js`
9. `js/core.js`
10. `js/apps.js`

**গুরুত্বপূর্ণ:** উপরের script তালিকাটি `index.html`-এ ঘোষিত path-এর হুবহু তালিকা—এটি সব path বর্তমানে repository-তে আছে বা load সফল হচ্ছে, তার নিশ্চয়তা নয়। নিচের maintenance note দেখুন।

## বর্তমান maintenance note

সর্বশেষ source audit-এ `index.html` এবং `sw.js`-এ নিচের path-গুলো পাওয়া গেছে, কিন্তু বর্তমান repository tree-তে সেগুলো নেই:

- `data/topics.js`
- `data/dictionary.js`
- `data/district-images.js`
- `js/quran-core.js`

এদিকে বর্তমান tree-তে আছে:

- `data/topics-dictionary.js` — topics ও dictionary data এক ফাইলে merged
- `data/district.js` — district data ও district image mapping/helper merged
- `js/quran.js`, `js/core.js`, `js/apps.js` — আগের একাধিক JavaScript file merged

অতএব, **script loading এবং Service Worker core asset list-এর পুরোনো path-গুলো যাচাই ও সংশোধন করা বাকি।** বিশেষ করে `sw.js`-এর install handler-এ core asset ব্যর্থ হলে নতুন cache install বাতিল হয়। তাই এই mismatch offline installation/update-এ প্রভাব ফেলতে পারে। শুধু README-তে path বদলালেই সমস্যার সমাধান হবে না; dependency ও global symbol যাচাই করে source file-গুলো আলাদাভাবে ঠিক করতে হবে।

## Feature পরিবর্তনের আগে

1. প্রথমে বর্তমান source tree ও সংশ্লিষ্ট function/selector/event খুঁজে দেখুন।
2. একই feature-এর markup, JavaScript, CSS, data এবং persistence একসঙ্গে পরীক্ষা করুন।
3. shared/global function বা `window.*` নাম বদলানোর আগে সব ব্যবহার খুঁজুন।
4. পুরোনো merged file name-কে বর্তমান path ধরে নেবেন না; repository tree যাচাই করুন।
5. কোনো feature-এর behavior বদলালে অপ্রাসঙ্গিক redesign বা অতিরিক্ত পরিবর্তন করবেন না।

## Code editing rules

- Code readable ও formatted রাখুন; minify করবেন না।
- CSS-এর existing selector থাকলে সেই rule-ই সম্পাদনা করুন; duplicate override যোগ করবেন না।
- `!important` ব্যবহার করবেন না।
- CSS rule order এবং JavaScript load order অকারণে পরিবর্তন করবেন না।
- `[NAME: ...] start` / `[NAME: ...] end` marker অক্ষত রাখুন।
- একই function-এর duplicate copy তৈরি করবেন না।
- ব্যবহারকারীর স্পষ্ট অনুমতি ছাড়া কোনো feature যেন notification, sensor, location বা অন্য device capability নিজে থেকে চালু না করে। প্রয়োজন হলে আগে user permission/choice নিতে হবে।
- অনুমতি ছাড়া `main`-এ push, merge বা release করবেন না।

## Offline ও Service Worker update policy

- `manifest.json` PWA install metadata নিয়ন্ত্রণ করে।
- `sw.js`-এর `CORE_ASSETS` ও `OPTIONAL_ASSETS` offline cache-এর asset নির্ধারণ করে।
- নতুন local asset যোগ/সরানোর সময় HTML reference, actual repository path এবং Service Worker list—তিনটিই মিলিয়ে দেখতে হবে।
- **Update order:** আগে HTML/JS/CSS/data/assets-এর কাজ শেষ ও যাচাই → তারপর `sw.js`-এর asset list/cache version প্রয়োজনমতো update → শেষে online ও offline browser test।
- Cache version বাড়ানো একা যথেষ্ট নয়; প্রতিটি required asset-এর path এবং response সফল হওয়া জরুরি।

## Content & attribution

- Quran text, translation, hadith, font ও অন্যান্য third-party content-এর attribution এবং license সংশ্লিষ্ট data/file বা license directory-তে যাচাই করতে হবে।
- Font license files: `fonts/licenses/` (যে font-এর license সেখানে অন্তর্ভুক্ত আছে)।
- কোনো content-এর উৎস বা license নিশ্চিত না হলে README-তে অনুমানভিত্তিক attribution যোগ করবেন না।

## Project roadmap

Navigation, page-specific header, settings, shared list/picker, PWA-phone integration এবং পরবর্তী structural কাজের পরিকল্পনা [Implementation Roadmap & Structure Map](docs/IMPLEMENTATION-ROADMAP.md)-এ রাখা হয়েছে। Roadmap-এর কোনো item সম্পন্ন বলে গণ্য হবে না, যতক্ষণ না source review এবং প্রয়োজনীয় browser/device verification নথিভুক্ত হয়।
