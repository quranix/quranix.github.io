# Reading App Improvements — Current Source Map & Future Plan

> **Source sync:** 2026-12-16। এটি implementation plan; checklist-এ কোনো item থাকলেই সেটি current source-এ implemented বা runtime-tested—এমন নয়। Current implementation-এর সত্যতা সংশ্লিষ্ট source file থেকে যাচাই করতে হবে।
>
> **Project rules:** Offline-first, free core features, mobile-first, scoped changes, no duplicate logic/UI, no `!important`, no duplicate CSS override blocks, preserve `[NAME]` markers, preserve script order and readable formatting. Service Worker update সব runtime source/asset change শেষে।

## 1. Current file ownership

| Area | Current source |
|---|---|
| Quran reader, ayah rendering, reading navigation/audio integration | `js/quran.js` |
| Mushaf renderer, page navigation, frames/fonts | `js/mushaf.js` |
| Tafsir page, group loading, text rendering | `js/tafsir.js` |
| Shared navigation, Profile, detailed Stats, reading-position services | `js/core.js` |
| Local Backup/Restore popup and import/export | `js/apps.js` |
| Google sign-in, Drive authorization, Cloud Backup/Restore | `js/cloud-sync.js` |
| Download queue, offline package storage and IndexedDB access | `js/download-manager.js` |
| Reading/feature presentation | `css/features.css` |
| Theme, typography, shared controls and base styles | `css/settings.css` |
| Quran source data | `quran-data.js` |
| Topics and dictionary | `data/topics-dictionary.js` |
| Mushaf text pages | `data/mushaf-indopak-15.json`, `data/mushaf-madina-15.json` |
| Tafsir group index | `data/tafsir-groups.js` |
| PWA offline/update behavior | `sw.js`, `update.json`, `manifest.json` |

Full current script loading order and offline details: `docs/DEVELOPMENT Guide.md`.

## 2. Quran Reader — `js/quran.js`

### Existing source responsibilities
- Surah/Juz browsing, ayah display and reader navigation.
- Translation, word-by-word, Tajweed, Hifz and Tafsir entry/integration.
- Ayah bookmarks, notes, highlights and reading history.
- Reader controls, auto-scroll and ayah audio integration.

### Future work / verify before implementation
- Normal, Focus and Study reading modes; preserve exact reading position when switching.
- Separate Arabic/translation font size, line-height, paragraph spacing and content width.
- Improve highlight/note management and navigation to saved ayahs.
- Reading history filters and a clear resume/continue-reading experience.
- Audio range repeat, repeat count, queue/resume and ayah synchronization—only where current player can support it without a duplicate audio engine.
- Keyboard, screen-reader and reduced-motion behavior.

## 3. Mushaf — `js/mushaf.js`

Current source has a separate Mushaf renderer and page navigation, with Indo-Pak and Madina 15-line data/font paths. Keep Mushaf-specific header/footer and layout ownership inside its dedicated module; do not duplicate these controls in the normal Quran reader.

### Regression checks
- Page navigation and selected page.
- Resume/Back restores the intended Mushaf page.
- Indo-Pak and Madina layouts both render with the correct font/frame assets.
- Hiding/showing header and footer does not shift the Mushaf page position.
- Offline behavior: Indo-Pak lazy cache; Madina online preview and user-downloaded IndexedDB package.
- Small mobile viewport, tablet and desktop layout.

These are test requirements; source presence alone does not establish that each runtime check has passed.

## 4. Tafsir — `js/tafsir.js`

- Dedicated Tafsir page and ayah-group index.
- Text rendering uses text nodes/textContent rather than injecting untrusted markup.
- Data flow: cache → local downloaded package → CDN fallback.
- `data/tafsir-groups.js` contains grouping metadata and is loaded as needed.
- Visual styles live in `css/features.css`; settings must use the shared saved preference.

### Regression checks
- Loading, success, missing text, 404, network error and offline package paths.
- Long Bengali/Arabic text, paragraph spacing and readable width.
- Mobile, tablet, desktop; Light, Dark and System themes.
- Back navigation and saved reading context.

## 5. Personal data, Profile and Stats

- Profile and detailed Stats page source: `js/core.js`.
- Local Backup/Restore popup and JSON import/export: `js/apps.js`.
- Google account and Cloud Backup/Restore: `js/cloud-sync.js`.
- Downloaded packages and offline data: `js/download-manager.js`.

### Current source update (2026-12-16)
Profile, Stats, Backup & Restore and Cloud Sync layouts have received source-level UI changes. JavaScript syntax checks passed after those edits; browser/mobile visual checks and full local/cloud backup round-trip tests remain open. Do not treat these changes as a released version until version/cache/manifest alignment and release validation are done.

### Planned improvements
- Clear separation of local data, account status and cloud actions.
- Stats labels must explain exactly what is counted; do not infer reading time or ayah totals from surah-level history.
- Backup export/import must preserve schema compatibility.
- Restore must make it clear which data will be written and warn users to back up current data first.
- Failed multi-key import should not leave a partial state; retain rollback/error handling.
- Cloud sign-in and Drive authorization remain separate; auto-backup must remain opt-in.
- Test signed-out, signed-in, Drive permission denied/expired, offline, quota/error and account-switch cases.

## 6. CSS and responsive UI

### `css/features.css`
- Quran reader, Mushaf-adjacent UI, Tafsir, Tracker, Profile/Stats, dialogs and feature page components.
- Keep existing selectors and markers; edit current rules in place.
- Check long Bengali labels, Arabic text, small viewport overflow and keyboard focus.

### `css/settings.css`
- Font faces, design tokens, base styles, theme and shared settings/control foundations.
- Do not move theme/font foundation after dependent rules.
- Maintain Light/Dark/System contrast and user font scaling.

## 7. Data and offline policy

- Do not manually edit generated `quran-data.js`.
- Reuse existing Quran, topics, dictionary, Mushaf and Tafsir group data; avoid duplicate data stores.
- Hadith chapter data is stored under `data/hadith/<collection>/`; Android preparation excludes this folder and uses the existing package/runtime fetch paths. Verify offline behavior separately.
- Audio files are not bundled in the Android APK; the audio manifest is bundled and user downloads are managed separately.
- Indo-Pak Mushaf data/font are lazy assets; Madina data/font can be downloaded into the existing `quranix-content` IndexedDB store.
- Any new data package must have schema/size validation, progress/error handling and a clear deletion/re-download path.

## 8. Manifest and Service Worker

- `manifest.json`: only declare shortcuts/file handlers that the app actually supports.
- `update.json`: keep file paths, actual byte sizes, total size and release notes accurate.
- `sw.js`: core assets must cover app startup dependencies; lazy assets should remain lazy.
- Update cache/version only after all related runtime source and asset changes are complete.
- Documentation-only edits do not require a Service Worker cache bump.

## 9. Implementation order

1. Complete and visually validate current Profile/Stats/Backup/Restore UI.
2. Test local Backup/Restore round-trip and rollback/error paths.
3. Test Google sign-in, Drive permission and Cloud Backup/Restore.
4. Complete Mushaf Resume/Back and header/footer position regression.
5. Complete Tafsir loading/offline/error-state regression.
6. Review reader modes, history, typography and audio enhancements against existing source.
7. Accessibility, responsive and performance review.
8. Update manifest/cache/release metadata last, only if runtime files changed.

## 10. Acceptance checks

- [ ] No loss of existing local data or backup compatibility.
- [ ] Local Backup export → clean profile/import → restored data matches.
- [ ] Failed Restore does not leave partial writes.
- [ ] Cloud Backup/Restore works with explicit Drive authorization and account matching.
- [ ] Auto Backup remains opt-in and handles offline recovery.
- [ ] Mushaf Resume/Back, both layouts and page-position stability pass.
- [ ] Tafsir success, missing-data, network-error and downloaded-offline paths pass.
- [ ] Mobile/tablet/desktop and Light/Dark/System layouts pass.
- [ ] Keyboard focus, ARIA labels and touch targets are usable.
- [ ] Service Worker and Android bundle contain the correct runtime assets.
- [ ] Static checks and real runtime tests are reported separately.

**Status rule:** A source edit or syntax check is not a visual/runtime pass. Mark an item complete only after its stated acceptance test has actually passed.
