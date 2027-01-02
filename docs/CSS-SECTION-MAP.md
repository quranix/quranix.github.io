# CSS Section Map

**Baseline:** `early` — `a4b851974c54faccf8d4b628bb220a35a27247e4` (2026-12-31)
**Source of truth:** stylesheet links in `index.html`; order below is the actual load order.
**Inventory:** 37 stylesheets are loaded at runtime; the repository contains 38 CSS files. `surah/surah.css` is the only CSS file not linked by `index.html`.

## Runtime stylesheet order

| # | File | Responsibility |
|---:|---|---|
| 1 | `src/styles/tokens.css` | Font and theme tokens |
| 2 | `src/styles/base.css` | Base layout, shared controls, utilities and foundational styles (489 lines) |
| 3 | `src/styles/scrollbar.css` | Scrollbar styling |
| 4 | `src/prayer-calendar/prayer-tools.css` | Shared prayer-tool, compass and switch controls |
| 5 | `src/styles/base-surfaces.css` | Home tiles, help, dropdown and popup surfaces |
| 6 | `src/styles/base-search.css` | Shared search styles |
| 7 | `src/styles/base-components.css` | Shared component styles |
| 8 | `src/styles/base-responsive.css` | Base responsive rules |
| 9 | `src/quran/quran-reader.css` | Quran reader and reader-related final responsive overrides |
| 10 | `src/ui/picker.css` | Picker |
| 11 | `src/features/shared-ui.css` | Shared UI |
| 12 | `src/features/icon-map.css` | Icon mapping |
| 13 | `src/prayer-calendar/prayer-times.css` | Prayer times |
| 14 | `src/prayer-calendar/hijri-calendar.css` | Hijri calendar |
| 15 | `src/prayer-calendar/tasbih.css` | Tasbih |
| 16 | `src/library/tracker.css` | Tracker |
| 17 | `src/prayer-calendar/dua.css` | Dua |
| 18 | `src/quran/topics-dictionary.css` | Quran topics and dictionary |
| 19 | `src/settings/settings-panel.css` | Settings panel |
| 20 | `src/home/dashboard-editor.css` | Home dashboard editor |
| 21 | `src/library/downloads.css` | Downloads |
| 22 | `src/ui/support.css` | Support UI |
| 23 | `src/features/features.css` | Cross-feature styles and later shared overrides (824 lines) |
| 24 | `src/home/home-layout.css` | Home layout |
| 25 | `src/home/home-quick-actions.css` | Home quick actions |
| 26 | `src/prayer-calendar/prayer-times-layout.css` | Prayer layout overrides |
| 27 | `src/prayer-calendar/hijri-calendar-ui.css` | Hijri UI overrides |
| 28 | `src/library/tracker-layout.css` | Tracker layout overrides |
| 29 | `src/quran/ayah-audio.css` | Ayah audio |
| 30 | `src/quran/full-player.css` | Full audio player |
| 31 | `src/features/ui-states.css` | Feature UI states |
| 32 | `src/features/app-components.css` | App components |
| 33 | `src/prayer-calendar/reminders.css` | Reminders |
| 34 | `src/settings/settings.css` | Settings-specific overrides |
| 35 | `src/features/secondary.css` | Secondary feature styles |
| 36 | `src/library/library.css` | Library styles |
| 37 | `src/library/ramzan-30-asor.css` | Ramadan book list and reader |

## Cascade and extraction rules

- `base.css` loads before the feature stylesheets. Do not move a base rule into a later module unless its cascade position is intentionally preserved.
- `features.css` is 824 lines in this baseline; its current section markers are at lines 1, 4, 8, 176, 178, 468, 525, 532, 634, 732, 773, 776 and 823. The old 1,211-line/715-line map and its old line ranges are obsolete.
- The Home layout and quick-action files, prayer/Hijri/tracker layout files, and audio files are separate stylesheet links after `features.css`; preserve their order.
- Repeated selectors across files are not automatically duplicates. Compare selector, property, specificity, media/supports context and source order before removing any declaration.
- `surah/surah.css` is outside the runtime cascade. Do not treat it as a loaded app stylesheet without changing and verifying the HTML entry point.

## Validation before a CSS move

1. Check the current stylesheet order in `index.html`.
2. Trace selectors to their JS/HTML consumers and later overrides.
3. Move only a contiguous, coherent block and preserve its cascade position.
4. Run static checks and browser/PWA/Android visual regression at representative widths and themes.
5. Update this map in the same documentation change when the CSS inventory or load order changes.
