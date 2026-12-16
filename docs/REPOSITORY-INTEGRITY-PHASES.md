# Quranix — Repository Integrity & Reliability Work Plan

> এই নথি সাময়িক কাজের তালিকা। প্রতিটি কাজ বাস্তবে সম্পন্ন ও যাচাই হলে সংশ্লিষ্ট item এই ফাইল থেকে **মুছে ফেলতে হবে**—completed section বা archive হিসেবে রেখে দেওয়া যাবে না। সব item মুছে গেলে পুরো ফাইলটি repository থেকে delete করতে হবে।
>
> **কাজের নিয়ম**
> - কাজের আগে বর্তমান `main` branch-এর code পুনরায় inspect করতে হবে।
> - আগে finding reproduce, তারপর minimal fix, তারপর সংশ্লিষ্ট regression test।
> - কোনো item শুধু code edit করলেই complete নয়; নির্ধারিত verification পাস করতে হবে।
> - অনিশ্চিত data অনুমান করে পূরণ করা যাবে না। নির্ভরযোগ্য source না পেলে unresolved রাখতে হবে।
> - একসঙ্গে unrelated কাজ নয়; CSS/JS load order, existing markers ও repository conventions অক্ষুণ্ণ রাখতে হবে।
> - সব code/data change শেষ হওয়ার পরেই প্রয়োজনীয় Service Worker cache/version update করতে হবে।
> - কাজ `main` branch-এ; নতুন branch নয়।
>
> **Baseline snapshot:** `v2.0.353` — source metadata snapshot 2026-12-16। `index.html`, `sw.js`, `update.json` ও Android Gradle একই release label-এ (Android versionCode 353)। `main`-এ v2.0.353 label-এর পরেও source commits আছে; তাই label-টি পরবর্তী edits-এর deployment proof নয়। ছয়টি Hadith collection-এর ৩৩৭টি chapter file record-level parse হয়েছে: মোট ৩৪,৩২৯ record; Arabic-empty ১৭৪টি, schema-flagged ৩১৩টি। 2026-12-16 metadata recheck-এ সব collection-এর chapter ID/title/count consistency pass করেছে; text-source freshness নয়। Update manifest-এ ৪০টি file; Service Worker-এ ২৭টি core ও ৩০টি lazy asset। Git tree-র tracked blob size sum প্রায় 783.1 MiB; এটি published-site artifact size নয়।

---

## Phase 0 — Findings Revalidation & Baseline

- [ ] Master Document ও Reading App plan-এ থাকা বাকি ঐতিহাসিক findings বর্তমান source-এ একে একে verify করা; documentation snapshot sync সম্পন্ন হলেও এটি full code audit নয়।
- [ ] প্রতিটি finding-কে Confirmed Bug, Data Integrity, Code Quality, Security/Privacy অথবা Runtime-only Verification হিসেবে শ্রেণিবদ্ধ করা।

## Phase 1 — PWA Update & Cache Integrity

### 1.1 Update manifest byte-size sync

- [ ] Release version/notes নির্ধারণের পরে `update.json`-এ actual byte size sync করা। সর্বশেষ `main` source comparison (2026-12-16, `d4ff122`-সহ): `js/core.js` 252,565 → 252,565 এবং `js/cloud-sync.js` 23,822 → 23,822 bytes মিলে গেছে; `js/apps.js` 510,250 → 511,119 bytes এখনো mismatch।
- [ ] `npm run update:sizes` চালিয়ে manifest size refresh; এরপর `npm run validate:update` pass এবং GitHub Actions validation result নিশ্চিত করা।

### 1.2 Wi-Fi-only update gate (source change merged; runtime validation pending)

- [ ] `js/apps.js`-এর Wi-Fi gate (`d4ff122`) supported target browsers-এ `navigator.connection.type === 'wifi'` সঠিকভাবে শনাক্ত করে কি না পরীক্ষা।
- [ ] API unsupported/unknown হলে update check ও download fail-closed হয়—এবং ব্যবহারকারীকে পরিষ্কার বার্তা দেখায়—যাচাই।
- [ ] নতুন PWA registration-ও Wi-Fi gate-এর অধীন; mobile data-তে প্রথমবার app খোলা হলে Service Worker registration না হওয়ার প্রভাব ও পরবর্তী Wi-Fi connection-এ recovery পরীক্ষা।
- [ ] Wi-Fi, mobile data, offline এবং connection-type unknown—চার অবস্থায় update check, download, existing registration ও cache preservation পরীক্ষা।
- [ ] Browser/OS API connection type নির্ভরযোগ্যভাবে না জানালে Wi-Fi-only behavior সর্বত্র guarantee করা যায় না—supported device/browser matrix নথিভুক্ত করা।

### 1.3 Update regression

- [ ] Fresh install থেকে update test।
- [ ] আগের একাধিক version/cache থেকে সরাসরি বর্তমান version-এ update test।
- [ ] Wi-Fi/online অবস্থায় update ও offline অবস্থায় graceful fallback test।
- [ ] Update চলাকালে network বিচ্ছিন্ন হলে recovery test।
- [ ] Update-এর পর Tafsir, Cloud Sync, Quran data, font ও icon load test।
- [ ] Service Worker cache ও active controller version বাস্তবে পরীক্ষা।

## Phase 2 — Tafsir & Mushaf Functional Bugs

### 2.1 Tafsir error-state regression (source fix merged)

- [ ] Tafsir loading state, missing data, fetch failure ও error message flow runtime-এ পরীক্ষা; undefined `ttsStopAll()` source call `d2fd05f`-এ সরানো হয়েছে।
- [ ] Error handler-এর ভেতরে আবার error ছুড়ে UI আটকে যাচ্ছে কি না পরীক্ষা।

### 2.2 Mushaf: Resume/Back page restoration (source API fixes merged)

- [ ] Saved Mushaf page থেকে Resume কাজ করে কি না runtime-এ পরীক্ষা; restore API/source call fixes `511dfb3` ও `86bc9a4`-এ রয়েছে।
- [ ] Mushaf থেকে Back করলে আগের সঠিক page/position ফিরে আসে কি না পরীক্ষা।
- [ ] Madani ও Indo-Pak Mushaf—দুই layout-এ restore পরীক্ষা।
- [ ] Quran surah/ayah resume flow অপরিবর্তিত আছে কি না regression test।
- [ ] `js/quran.js`-এ `t:"m"` route/restore handling আছে কি না যাচাই এবং duplicate/conflicting navigation এড়ানো।

## Phase 3 — Hadith Data Integrity

### 3.1 Arabic-empty records

- [ ] Phase 0-তে পাওয়া প্রতিটি Arabic-empty record-এর collection, chapter file, hadith number ও local index তালিকাভুক্ত করা।
- [ ] প্রতিটি record-এর authoritative Arabic source শনাক্ত; collection-level source list-কে নির্দিষ্ট hadith-এর প্রমাণ হিসেবে ব্যবহার নয়।
- [ ] Arabic text পাওয়া গেলে মূল source-এর সঙ্গে হরকত/চিহ্নসহ যথাসম্ভব নির্ভুল মিলিয়ে নেওয়া।
- [ ] Source-এ text অনুপস্থিত/অপ্রাপ্য হলে অনুমান করে Arabic যোগ না করা; unresolved হিসেবে নথিভুক্ত করা।
- [ ] Arabic text যোগ/সংশোধনের পর record count, duplicate, chapter reference ও JSON/JS parse পুনরায় পরীক্ষা।

### 3.2 `text_schema_issues` flags

- [ ] বর্তমান flagged record-গুলোর পূর্ণ তালিকা collection/chapter/hadith number অনুযায়ী তৈরি।
- [ ] প্রতিটি flag-এর language, issue code ও সংশ্লিষ্ট field আলাদাভাবে পরীক্ষা।
- [ ] False-positive flag এবং প্রকৃত missing/invalid text আলাদা করা।
- [ ] সংশ্লিষ্ট text সত্যিই ঠিক না করে flag সরানো যাবে না।
- [ ] Resolved flag কেবল evidence ও field validation-এর পরে সরানো।
- [ ] Arabic, Bengali, English, sanad, grade ও reference—কোন field পরিবর্তিত হয়েছে তা প্রতিটি পরিবর্তনে নথিভুক্ত।
- [ ] পরিবর্তনের পরে flagged count ও data integrity পুনরায় গণনা।

### 3.5 Hadith audit documentation

- [ ] `docs/implementation/qx-hadith-review.md`-এ প্রতিটি পরিবর্তনের date, exact record, file, before/after, source URL/page, verification status ও commit যোগ করা।
- [ ] Collection-level provenance-কে record-level citation হিসেবে উপস্থাপন না করা।
- [ ] Unresolved record ও verified correction স্পষ্টভাবে পৃথক রাখা।
- [ ] সব ছয়টি collection-এর chapter count, record count, duplicate ও reference consistency পুনরায় যাচাই।

## Phase 4 — Apps.js Dictionary & Code Quality

### 4.1 Word-by-Word dictionary duplicate keys (source cleanup done)

- [ ] Duplicate-key cleanup-এর পর সংশ্লিষ্ট শব্দের lookup, diacritics stripping ও prefix fallback regression test; source cleanup v2.0.349 changelog-এ নথিভুক্ত।
- [ ] Dictionary change-এ unrelated translation entry হারায়নি তা যাচাই।

### 4.2 Function reassignment wrappers (source audit done)

- [ ] Mode switch, Surah open, Juz open ও prayer alert regression test; audit-এ source change প্রয়োজন পাওয়া যায়নি।

### 4.3 Variable scope/redeclaration (source audit done)

- [ ] সংশ্লিষ্ট feature regression test; audit-এ source change প্রয়োজন পাওয়া যায়নি।

## Phase 5 — Android, Offline Assets & Repository Hygiene

### 5.1 Tracker iframe offline asset resolution

- [ ] Android offline অবস্থায় Tracker font ও assets load হয় কি না runtime পরীক্ষা।
- [ ] Tracker-এর localStorage/data bridge ও existing functionality Android runtime-এ পরীক্ষা।

### 5.2 Android Auto Backup policy

- Android `allowBackup=true` ও API 37 policy source audit করা হয়েছে; broad data exclusion যোগ করা হয়নি। Cloud Drive token memory-only, আর local auto-backup preference আলাদা localStorage key-তে। Source audit commit: `dbb88a2`।
- [ ] Android device-এ app data backup/restore এবং OAuth/cloud backup-এর runtime behavior পরীক্ষা।

### 5.3 Asset cleanup (source reference cleanup done)

- [ ] Mushaf SVG asset reference এবং Android-generated plain SVG fallback-এর runtime regression check; dead SW lazy reference সরানো হয়েছে।

### 5.4 Repository size & ignore rules

- বর্তমান tree 783 MiB; GitHub Pages-এর published-site maximum 1 GB ও source repository recommended limit 1 GB। Audio প্রায় 680 MB; বর্তমান অবস্থায় limit-এর নিচে, কিন্তু নতুন বড় audio/data যোগের আগে size monitor করতে হবে।
- [ ] কোনো existing audio বা Hadith data user approval ছাড়া সরানো/কমপ্রেস নয়।

## Phase 6 — Full Regression & Release Verification

### 6.1 Static checks

- [ ] JavaScript-generated/dynamic asset references resolve হয় কিনা যাচাই।

### 6.2 Browser/PWA runtime

- [ ] Desktop browser-এ app startup, navigation ও console error check।
- [ ] Mobile browser-এ responsive layout ও navigation check।
- [ ] Tafsir success, loading, missing-data ও network-error states test।
- [ ] Mushaf Resume/Back এবং page-position restoration test।
- [ ] Hadith search, chapter navigation ও detail display test।
- [ ] Word-by-Word dictionary regression test।
- [ ] Online থেকে offline transition ও offline cold start test।
- [ ] পুরোনো installed PWA থেকে বর্তমান version-এ update test।
- [ ] Update failure/rollback/retry test।

### 6.3 Android runtime

- [ ] `npm run prepare:android` সফলভাবে চালানো।
- [ ] `npx cap sync android` দিয়ে web asset sync যাচাই।
- [ ] Android Studio থেকে APK build।
- [ ] APK-তে Tracker font/assets offline test।
- [ ] Mushaf, Tafsir, Hadith ও audio feature runtime test।
- [ ] Android backup/restore policy যাচাই।
- [ ] Debug/Release build-এ OAuth ও Cloud Backup regression test।

### 6.4 Final release integrity

- [ ] Release-এর পরে fresh install ও existing PWA update—দুই পথেই smoke test।
- [ ] Static, Browser, PWA ও Android verification result আলাদাভাবে নিশ্চিত।
- [ ] সব Phase-এর সব item সম্পন্ন ও যাচাইকৃত হওয়ার পরে এই tracking file delete করা।

---

## Completion & deletion rule

এই ফাইলের কোনো কাজ complete হিসেবে গণ্য হবে কেবল তখনই, যখন:
1. সংশ্লিষ্ট code/data change সম্পন্ন;
2. নির্ধারিত verification পাস;
3. প্রয়োজনীয় documentation/change log update সম্পন্ন;
4. কাজের item এই ফাইল থেকে মুছে ফেলা হয়েছে।

**শেষ item-টিও মুছে গেলে `docs/REPOSITORY-INTEGRITY-PHASES.md` delete করতে হবে।** অসম্পূর্ণ item থাকলে ফাইল delete করা যাবে না।
