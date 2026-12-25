# CSS Section Map

**Scope:** `index.html`-এ load হওয়া CSS-এর মধ্যে বড় দুইটি stylesheet: `src/features/features.css` এবং `src/styles/base.css`।
**নীতি:** এই map source order ধরে তৈরি। একই feature-এর পরের override-কে মূল block থেকে আলাদা করে নতুন stylesheet-এ সরানো যাবে না, যদি না load order হুবহু সংরক্ষিত থাকে। একটি contiguous final shared-override block নতুন stylesheet-এ সরানো হয়েছে; exact source block ও load position যাচাই করা হয়েছে।

## `src/features/features.css` — 715 lines

> নিচের টেবিলের লাইন নম্বর আগের ১,২১১ লাইনের ফাইল অনুযায়ী। ৭১৫–১,২১১ লাইনের ব্লকগুলো এখন নিচের ফাইলগুলোতে, `index.html`-এ ঠিক একই ক্রমে (`features.css`-এর ঠিক পরে):
>
> `home-quick-actions.css` (৭১৫–৭৪৯), `prayer-times-layout.css` (৭৫০–৭৬২), `hijri-calendar-ui.css` (৭৬৩–৭৯৩), `tracker-layout.css` (৭৯৪–৮১৩), `topics-dictionary-overrides.css` (৮১৪–৮২৯), `settings-overrides.css` (৮৩০–৮৫৯), `gestures-early-pass.css` (৮৬০–৮৬৯), `shared-ui-overrides.css` (৮৭০–৯৯২), `ayah-audio.css` (৯৯৩–১,০৮৩), `home-component-overrides.css` (১,০৮৪–১,২১১)। এরপর আগের `prayer-calendar-tracker-overrides.css` ইত্যাদি।
> প্রতিটি ফাইলের নিয়মগুলো অক্ষরে অক্ষরে সরানো, শুধু উপরে একটি ছোট মন্তব্য যোগ হয়েছে।

| Lines | Section / content | Treatment |
|---|---|---|
| 1–175 | File header, tools/shared UI overrides; header, nav, audio, buttons, focus, modals | Shared cascade layer; keep in place |
| 176–445 | My Space count chips, prayer list/location card and related feature rules | Mixed feature blocks; inspect exact boundaries before extraction |
| 447–603 (original) | Home hero/date/resume, splash behavior and responsive rules | Original Home hero/dashboard block (447–525) extracted to `src/home/home-layout.css`; remaining splash/responsive rules stay in `features.css`. Original source position preserved. |
| 604–714 | Wide-screen page-width rules and related layout behavior | Global layout layer; do not move into a feature file |
| 715–749 | Home page, hero and quick actions | Topic block, but later Home overrides occur at 1084–1212 |
| 750–762 | Prayer times, azan and flip clock | Topic block; later overrides occur at 1213–1226 |
| 763–793 | Hijri calendar and pointer/hover behavior | Topic block; later overrides occur at 1227–1261 |
| 794–813 | Tracker, khatam and reading goal | Topic block; later overrides occur at 1262–1346 |
| 814–829 | Hadith, topics and dictionary | Topic block; later related rules occur at 1413–1462 |
| 830–859 | Settings panel | Topic block; later settings rules occur at 1463–1475 |
| 860–869 | Dashboard editor and gestures | Candidate for separate topic file only after confirming no later coupled overrides |
| 870–992 | Shared UI overrides (second cascade pass) | Keep as a distinct later shared-override layer |
| 993–1083 | Ayah audio player `#audioBar` | Candidate contiguous audio block; preserve its current position |
| 1084–1212 | Home page, hero and quick actions (later override pass) | Must remain later than 715–749 |
| 1213–1226 | Prayer times, azan and flip clock (later override pass) | Must remain later than 750–762 |
| 1227–1261 | Hijri calendar (later override pass) | Must remain later than 763–793 |
| 1262–1346 | Tracker, khatam and reading goal (later override pass) | Must remain later than 794–813 |
| 1347–1462 (original) | Asma-ul-Husna, Dua, Learn, Hadith, topics and dictionary | Extracted as one original-position cascade pass to `islamic-content-overrides.css` |
| 1463–1474 (original) | Settings panel final responsive overrides | Extracted to `settings-responsive-overrides.css`; remains after the Asma/Dua/Hadith pass |
| 1463–1475 | Settings panel (later override pass) | Must remain later than 830–859 |


### `features.css` extraction decision

- Do not merge each feature's early and late blocks into one new file: that would change their cascade position relative to shared UI and other features.
- A future split may create separate *cascade-pass* files, loaded at the exact original positions, or extract a contiguous block without changing its relative position. The latter requires editing the stylesheet import list at the matching point.
- The repeated topic sections are not automatically duplicate CSS. They are explicit later override passes.
- The former final Prayer times, Hijri and Tracker pass (old lines 1213–1345) now lives in `src/styles/overrides/prayer-calendar-tracker-overrides.css`, immediately after `features.css`.
- The former Asma-ul-Husna/Dua/Learn block plus later Hadith/topics/dictionary overrides (old lines 1347–1462) now lives in `src/styles/overrides/islamic-content-overrides.css`.
- The final Settings responsive block (old lines 1463–1474) now lives in `src/styles/overrides/settings-responsive-overrides.css`.
- Both pass files are loaded immediately after the remaining `features.css`, in their original source order and before `shared-ui-refinements.css`. The extracted source slices were moved verbatim.
- Remaining `features.css` sections and `base.css` still need further safe extraction. Browser/PWA/APK visual regression is not yet complete.

## `src/styles/overrides/prayer-calendar-tracker-overrides.css` — 134 lines (header included)

- Holds the original final Prayer times, Hijri calendar and Tracker cascade pass.
- Must load immediately after `features.css`, before all later feature passes.

## `src/styles/overrides/islamic-content-overrides.css` — 117 lines (header included)

- Holds the original Asma-ul-Husna, Dua, Learn, Hadith, topics and dictionary cascade pass.
- Must load immediately after the remaining `features.css` and before `settings-responsive-overrides.css`.

## `src/styles/overrides/settings-responsive-overrides.css` — 14 lines (header included)

- Holds the original final Settings responsive override block.
- Must load immediately after `islamic-content-overrides.css` and before `shared-ui-refinements.css`.

## `src/styles/overrides/shared-ui-refinements.css` — 59 lines

- Contains the exact former final shared-UI cascade pass from `features.css` (including its final responsive fixes).
- Must remain loaded immediately after `features.css`; moving it later would change its order relative to the topic/final override layers.

## `src/styles/base.css` — 858 lines

| Lines | Section / content | Treatment |
|---|---|---|
| 1–139 | Header, base layout primitives, toast and screen-reader utility | Core base; keep foundational rules early |
| 140–239 | Suggestion chips, list items, icons, headings and message styles | Mixed shared components; avoid broad extraction |
| 240–249 | `qxMorePulse` animation | Small isolated block; extraction has little value |
| 250–321 | Search controls, tabs and select styles | Shared controls; check dependencies with base-components/base-search |
| 322–390 | Row, note, source and related small utility classes | Mixed utilities; low-value split |
| 391–483 | Global box sizing, body/button/input/main/#app, page transition and responsive foundation | Core base; keep foundational rules early |
| 484–638 | P3 tabs/cards/grid and compass/Qibla component rules | Contiguous component block; possible extraction candidate after confirming selector ownership and load order |
| 639–674 | Grid-dropdown item and Home tile icon/arrow rules | Home-specific but currently part of base cascade; candidate only if exact load position is preserved |
| 675–684 | Accent button | Shared component; likely belongs with button system, but verify existing module ownership first |
| 685–858 | Help steps, font family, hidden controls, grid dropdown, popup overlay/box and close controls | Mixed shared UI and popup rules; not one coherent topic block |

### `base.css` extraction decision

- The P3/compass block (484–638) is not a single-feature block: `.p3-tabs` is consumed by Tasbih, Prayer Times and Prayer Learn; `.p3-card`/`.p3-grid` are used by Prayer Times and Qibla; `.compass-dial` has a later responsive override in `src/prayer-calendar/tasbih.css`. Do not move this whole block into one feature stylesheet. Any future extraction must split by verified ownership and preserve the current `base.css`-before-feature-module cascade.
- The Home tile rules (639–674) are contiguous but share the base cascade with grid-dropdown behavior; don't move them without checking their consumers and overrides.
- The final 685–858 region mixes help, global font, popup, grid dropdown and close-button behavior; splitting by selector name alone is unsafe.
- The base foundation (1–139 and 391–483) should not be moved merely to reduce line count.

## Next implementation gate

1. Inspect `index.html` stylesheet order and the existing CSS modules for the proposed P3/compass block.
2. Trace every selector in a proposed block to its HTML/JS consumers and later overrides.
3. If safe, move only one contiguous block and preserve its exact cascade position. The P3/compass block is currently rejected as a whole-block extraction candidate.
4. Run the full static suite and inspect browser/PWA/APK layouts before marking the extraction complete.


## Additional safe split (2026-12-22)

The former `src/styles/base.css` was divided at the original contiguous shared prayer-tools block. Load order in `index.html` preserves the exact original sequence:

1. `src/styles/base.css` — foundational header, row, utility and global layout rules (former prefix).
2. `src/prayer-calendar/prayer-tools.css` — shared `.p3-*`, compass and `.switch-btn` rules (verbatim block).
3. `src/styles/base-surfaces.css` — home tile, help, dropdown and popup surface rules (verbatim suffix).
4. Existing `base-search.css`, `base-components.css` and `base-responsive.css` follow unchanged.

The prayer-tools module is shared by Prayer Times, Prayer Learn, Qibla and Tasbih; it is deliberately not nested under one feature's stylesheet. The later Tasbih compass responsive override remains later in the cascade.

The page-specific header controls IIFE was also extracted verbatim from the end of `src/navigation/navigation.js` into `src/navigation/page-header-controls.js`, loaded immediately after `navigation.js`. This preserves its runtime position before Settings and all subsequent scripts.


## Additional safe split (2026-12-22, Home + navigation)

- Original contiguous Home layout block (former `features.css` lines 447–525) moved verbatim to `src/home/home-layout.css`.
- `home-layout.css` is loaded immediately after `features.css`, the same cascade position as the extracted block. The remaining splash/responsive rules stay in `features.css`.
- Original PWA launch block (manifest shortcuts, Surah deep links and share target; 118 lines including section markers) moved to `src/navigation/launch-handlers.js`.
- `launch-handlers.js` is loaded immediately after `navigation.js` and before `app-init.js`, which calls the three launch handlers. No handler logic was duplicated.
- `navigation.js` retains routing, Android hardware-back handling and bars auto-hide; history and in-app Back handling live in `back-navigation.js`.
- During the extraction work, `sw.js` and `update.json` were left untouched; after the file moves were complete, both were refreshed once in the final cache/manifest pass. The cache revision is now `r35`.
- Static syntax and source-order checks passed. Browser/PWA/APK visual regression remains pending.


- Original navigation history and Back behavior block (283 lines including section markers) moved to `src/navigation/back-navigation.js`.
- It loads immediately after `navigation.js`; PWA launch handlers load after it, while `app-init.js` remains later. This keeps router definitions available before history/back setup and all launch handlers available before app initialization.
