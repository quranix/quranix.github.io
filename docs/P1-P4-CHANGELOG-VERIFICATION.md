# P1–P4 Change Log: Repository Verification

**Repository:** quranix/quranix.github.io  
**Branch checked:** `main`  
**Checked on:** 2026-12-05  
**Purpose:** Compare the previously recorded P1–P4 change-log tasks against the current source files. This document records only the verification gaps and items that still need review; it does not change application code.

## 1. Source files reviewed

- `index.html`
- `js/apps.js`
- `js/core.js`
- `js/quran.js`
- `css/features.css`
- `css/settings.css`

## 2. Items found in the repository

### P1 — UI improvements

- **Saved Card alignment:** A `[PHASE1-FIXES]` CSS section exists in `css/features.css` and sets the saved ayah number row to remain on one line with aligned content.
- **Hadith memorize action:** `js/quran.js` contains the Hadith detail memorize button and toggles the `psychology` icon between filled and unfilled states with the Bengali label “মুখস্থ”.
- **Bismillah handling:** `js/quran.js` contains Bismillah-prefix detection/removal for the first ayah of Surahs other than 1 and 9. This confirms the text-handling rule, not the visual banner order or spacing.
- **Word-by-word mode:** The feature and its hint bar exist in `js/apps.js` and `index.html`; the requested left/right navigation split was not confirmed by the source sections reviewed.

### P2 — UI and navigation improvements

- **Hijri icon state styling:** Hijri-specific icon selectors and exclusions exist in `css/features.css`. The exact requested active/fill behavior still needs visual verification.
- **Audio bar:** The player markup and styling exist in `index.html` and `css/settings.css`. The requested reduced control gaps need visual comparison at mobile and desktop sizes.
- **Three-dot menu:** Menu buttons and menu behavior exist in `js/quran.js`; the specific border removal and spacing change were not conclusively verified from the reviewed source.

### P3 — Dashboard and Habit Tracker

- **Today's reading goal:** `js/quran.js` contains a separate “আজকের লক্ষ্য” card and preset values 5, 10, and 20, with custom numeric input.
- **Custom habits:** `js/apps.js` contains four built-in suggestions: পানি খাওয়া, ব্যায়াম, সকালের দোয়া, and কুরআন পড়া; it also supports user-defined habits.
- **Multi-category tracker ring:** `js/apps.js` builds a multi-arc summary ring and clickable category legend. The original category colors are present in the tracker data.
- **Cooperation/Donate pill removal:** The Donate feature remains available in the More menu and its popup is present. Whether the specific old home/dashboard pill has been removed needs a visual comparison; it is not treated as confirmed from the existence of the Donate page alone.

### P4 — Settings improvements

- **Font settings:** Implemented as a dedicated settings popup renderer in `js/apps.js`, with app size, Arabic/Bengali font and font-size controls.
- **Translation/Tafsir/Audio settings:** Separate popup modes exist for translation, tafsir, and reciter selection.
- **Cancel/Done behavior:** The popup uses a draft object. Cancel closes without applying the draft; Done writes the selected values to the app preferences/settings.
- **Existing Settings entry points:** The Settings panel and Quran Reading Settings include links to the dedicated popup controls.
- **Presentation difference:** These are popup/sheet-style settings views, not independent navigable full pages. If “separate page” in the P4 requirement means a full page with its own route/view, that part remains incomplete.

## 3. Serial list — incomplete or not yet verified

The following work should be completed in order. “Not verified” means the source review alone did not prove the visual/behavioral requirement; it is not a claim that the feature is broken.

1. **P1 — Saved Card visual check:** Compare label, Surah/Ayah number, and Quick Menu alignment at mobile, tablet, and desktop widths.
2. **P1 — Hadith popup visual check:** Verify icon fill, label, Save star, and action-button single-row layout on narrow screens.
3. **P1 — Surah/Bismillah banner check:** Verify banner order, centering, top spacing, text sizing, and the no-Bismillah rule for Surah 1 and 9.
4. **P1 — Word-by-word navigation:** Verify the requested left/right navigation controls. If absent, implement them without changing the existing word selection or reading behavior.
5. **P2 — Hijri icon state:** Verify default, active, hover, focus, and pressed states against the intended icon design.
6. **P2 — Three-dot menu styling:** Verify the border is removed and spacing is correct in both Quran ayah cards and other relevant menus.
7. **P2 — Audio control spacing:** Verify the reduced gaps in the bottom audio bar at mobile, tablet, and desktop sizes.
8. **P3 — Today's goal presentation:** Confirm the goal box is visually separate and that 5/10/20/Custom options behave correctly; test saved goal persistence.
9. **P3 — Custom Habit suggestions:** Verify all four suggestions, duplicate prevention, custom entry, deletion, and persistence.
10. **P3 — Tracker ring and reports:** Verify all five category arcs, preserved colors, legend values, and category report navigation.
11. **P3 — Donate pill removal:** Inspect the Home/dashboard UI and confirm only the intended old pill is removed; do not remove the More-menu Donate feature.
12. **P4 — Separate settings presentation:** Decide whether popup-based settings satisfy the requirement. If full pages are required, convert the existing popup views into dedicated page views while retaining the current entry points.
13. **P4 — Shared settings state:** Test that changes made from each old and new entry point remain synchronized after reopening the settings.
14. **P4 — Cancel/Done regression:** Confirm Cancel discards every unsaved field and Done persists all fields, including after navigating between settings sections.
15. **P1–P4 — Regression pass:** Test offline behavior, existing user preferences, local data, and backup/restore compatibility after any implementation changes.

## 4. Scope and safety notes

- No application source code was changed during this verification.
- This commit adds documentation only.
- No Service Worker cache version change is included because no runtime asset was changed.
- Do not mark a visual item as complete based only on a matching CSS selector or JavaScript string; attach browser/device test evidence before changing its status to validated.
