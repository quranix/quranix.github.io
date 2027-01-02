# Quranix code map

Where to look. Update this file when files are added, moved or removed.

| Area | Files |
|---|---|
| Startup, utilities, errors | `src/core/` (`app-init.js`, `utils.js`, `error-log.js`, `icons-pending.js`, `theme-first-paint.js`, `in-app-detect.js`, `splash-hide.js`) |
| PWA, app update, badge | `src/core/pwa.js`, `sw.js`, `update.json` |
| Permissions | `src/core/permissions.js` |
| Home | `src/home/` |
| Quran reader | `src/quran/` (`quran-reader.js`, `audio-bar-height.js`, `reader-progress-offset.js`) |
| Mushaf | `src/quran/mushaf.js` (its CSS is inside the file) |
| Ayah audio, full player | `src/quran/ayah-audio.js`, `src/quran/full-player.js` |
| Surah audio | `src/quran/surah-audio.js` |
| Tafsir, word by word, tajweed, hifz | `src/quran/` |
| Downloads, offline, network prompt | `src/library/downloads.js` |
| Backup, cloud sync | `src/library/backup-restore.js`, `cloud-sync.js` |
| Library, My Space, saved, tracker | `src/library/` |
| Ramadan book reader | `src/library/ramzan-30-asor.js`, `src/library/ramzan-30-asor.css` |
| Ramadan book data | `data/ramzan-30-asor/index.json` and lazy chapter JSON files |
| Prayer times, reminders, qibla, dua, tasbih, Hijri | `src/prayer-calendar/` |
| Navigation, Back button, page header | `src/navigation/` (`restore-page.js`, `nav-height.js`) |
| Grid menu, popups, picker, search, gestures | `src/ui/` (`app-search.js`, `donate-page.js`) |
| Settings, themes | `src/settings/` |
| Hadith, document viewer | `src/study/` |
| Shared styles and icon classes | `src/styles/`, `src/features/` |
| Android native plugins | `android/app/src/main/java/com/dipu/quranix/` |
| Checks and build scripts | `scripts/`, `.github/workflows/` |

## Remember
- Script and CSS load order is set in `index.html`; do not reorder casually.
- `sw.js` refuses a reused `CACHE` name, so app changes need the r bump.
- `update.json` sizes: `npm run update:sizes`, then `npm test`.
- Icons: `<span class="ms">name</span>` (Material Symbols). Check that the glyph exists in the bundled font.
- Network type is often unknown in browsers; test download prompts in PWA and APK.
- CSS order notes: `docs/CSS-SECTION-MAP.md`. Task list: `docs/roadmap.md`.
