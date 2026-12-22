# CSS Duplicate Selector Audit — Current `src/` Layout

**Audit date:** 2026-12-22  
**Branch / base:** `main` at `62dde96f1c0e7666e96a2fefeed40d395f5ef9ef`  
**Scope:** All eight CSS files currently loaded by the application under `src/`.

## Files scanned

| File | Unique selector tokens* | Rule occurrences* |
|---|---:|---:|
| `src/features/features.css` | 901 | 1,019 |
| `src/features/secondary.css` | 176 | 197 |
| `src/library/library.css` | 123 | 135 |
| `src/picker/picker.css` | 62 | 66 |
| `src/quran-reader/quran-reader.css` | 336 | 374 |
| `src/reminders/reminders.css` | 43 | 43 |
| `src/settings/settings.css` | 180 | 186 |
| `src/styles/base.css` | 339 | 393 |

## Findings

A preliminary lexical scan found **107 selector tokens appearing in more than one file**. Three tokens (`0%`, `50%`, `100%`) are keyframe step labels rather than CSS selectors, leaving **104 cross-file selector candidates** for manual review.

Examples of repeated selectors:

| Selector | Files containing it |
|---|---|
| `#gridPopupBox` | `src/features/features.css`, `src/styles/base.css` |
| `.ayah .ar` | `src/features/features.css`, `src/quran-reader/quran-reader.css` |
| `.audio-bar` | `src/features/features.css`, `src/features/secondary.css`, `src/quran-reader/quran-reader.css` |
| `.audio-bar.with-nav` | `src/features/features.css`, `src/features/secondary.css`, `src/quran-reader/quran-reader.css` |
| `.surah-item` | `src/features/features.css`, `src/quran-reader/quran-reader.css` |
| `.header-tools` | `src/features/features.css`, `src/features/secondary.css`, `src/styles/base.css` |
| `:root` | `src/features/features.css`, `src/features/secondary.css`, `src/styles/base.css` |
| `nav button` | `src/features/features.css`, `src/features/secondary.css`, `src/styles/base.css` |
| `.dl-btn` | `src/features/features.css`, `src/settings/settings.css` |
| `.set-choice-control` | `src/features/features.css`, `src/settings/settings.css` |

## Interpretation and limitations

- A repeated selector is **not automatically duplicate or removable**. It may define different states, breakpoints, component variants, or intentional overrides.
- This scan is lexical, not a standards-complete CSS parse. It does not calculate selector specificity, compare declarations under matching media/supports conditions, or prove that two declarations are simultaneously active.
- The previous audit of root-level `css/settings.css` and `css/features.css` is historical; its selector counts and line numbers must not be applied to the current `src/` files.
- No CSS was changed during this audit.

## Next safe step

Review candidate selectors in small groups, comparing declarations and at-rule context. Consolidate only when the rules are demonstrably equivalent and the cascade/load order remains unchanged. Keep intentional responsive/state overrides separate. Run visual regression in browser and Android after each batch.
