# CSS Duplicate Selector Audit

**Date:** 2026-12-18  
**Scope:** Exact selector overlap between `css/settings.css` and `css/features.css`. The initial audit made no CSS changes; the Phase 1 cleanup below later removed only superseded declarations from `settings.css`.

## Summary

- Parsed selector rules: `settings.css` 907; `features.css` 1533.
- Exact selectors present in both files: **99**.
- Selectors with at least one differing declaration for the same property: **55**.
- Of those, selectors with differing declarations in both files' base (non-media/non-supports) rules: **12**.
- Selectors with only complementary declarations or same-value overlap: **44**.

This is an exact-selector inventory, not a claim that every pair is simultaneously active. Media/supports conditions are listed as context; conditional rules must be checked at the actual viewport/device before changing them.

## Cascade and specificity

`index.html` loads `css/settings.css` before `css/features.css`. For an identical selector, specificity is identical in both files. When both declarations are active and have equal importance, the later `features.css` declaration wins for properties it sets. More-specific selectors, !important, cascade layers, and conditional at-rules can change the result; do not assume every listed difference is an effective override.

Specificity is shown as **ID, class/attribute/pseudo-class, element/pseudo-element**. The values below are computed from the selector text; modern functional pseudo-classes may need browser/parser confirmation.

## A. Same-property differences

These selectors define at least one property differently across the two files. Lines are source line numbers in the current audited files. “Base conflict” means a differing property was found in non-conditional rules in both files.

| Selector | Specificity | settings.css lines | features.css lines | Different properties | Base conflict |
|---|---:|---:|---:|---|---|
| `#gridDropdown` | 1,0,0 | 1210, 2255, 2994 | 171 | width | No |
| `#gridPopupBox` | 1,0,0 | 1257, 2252, 2998, 3031 | 64, 332 | padding | No |
| `#gridPopupOverlay` | 1,0,0 | 1240 | 60 | padding | No |
| `#widthToggle` | 1,0,0 | 2630 | 253 | display | No |
| `.ac-box` | 0,1,0 | 1869, 2264 | 197, 244 | max-width, border-radius | No |
| `.ac-chip.on` | 0,2,0 | 1931 | 4038 | background, color | Yes |
| `.ac-ov` | 0,1,0 | 1859 | 249 | align-items | No |
| `.alert-row select` | 0,1,1 | 2286 | 906 | max-width | No |
| `.app-logo` | 0,1,0 | 2597 | 264 | width, height | No |
| `.audio-bar` | 0,1,0 | 3611 | 3409 | background, border-top, box-shadow | Yes |
| `.audio-bar.with-nav` | 0,2,0 | 3632 | 143 | bottom | No |
| `.ayah` | 0,1,0 | 3393, 5596 | 5631 | max-width | Yes |
| `.ayah .ar` | 0,2,0 | 3423, 4269 | 132, 3055, 5632 | line-height, letter-spacing | Yes |
| `.ayah.hadith-local .no > .ayah-number` | 0,4,0 | 4373 | 2038 | flex, width, justify-content | Yes |
| `.bar` | 0,1,0 | 408 | 260 | gap | No |
| `.compass-dial` | 0,1,0 | 952 | 1484, 1512 | width, height | No |
| `.g-menu-item` | 0,1,0 | 4976 | 2359, 3119, 3290, 4074 | min-height | Yes |
| `.header-tools` | 0,1,0 | 442 | 313 | gap | No |
| `.home-browse-nav` | 0,1,0 | 2225 | 495 | gap | No |
| `.home-category-grid` | 0,1,0 | 2535, 3048 | 517 | gap | No |
| `.home-quick-actions` | 0,1,0 | 2508, 3045 | 509, 517 | gap | No |
| `.home-tiles` | 0,1,0 | 2193 | 488, 502, 509 | gap | No |
| `.pp-btn` | 0,1,0 | 1471 | 6570, 6668 | padding | Yes |
| `.pp-row` | 0,1,0 | 1465 | 68 | gap | No |
| `.quick-jump` | 0,1,0 | 3758 | 293 | gap | No |
| `.quick-jump input` | 0,1,1 | 3765 | 4927 | font-size | No |
| `.quick-jump select` | 0,1,1 | 3765 | 4927 | font-size | No |
| `.qx-btn` | 0,1,0 | 2465 | 6668 | padding, border-radius | Yes |
| `.qx-custom-copy-action` | 0,1,0 | 2785 | 2028 | min-height | Yes |
| `.qx-custom-copy-box` | 0,1,0 | 2738 | 1983 | padding, gap | Yes |
| `.qx-custom-copy-row` | 0,1,0 | 2757 | 1999 | height, min-height, padding, border | Yes |
| `.qx-fa-controls` | 0,1,0 | 5090 | 84, 345 | gap | No |
| `.qx-fa-hero-art` | 0,1,0 | 5216 | 913 | min-height | No |
| `.qx-fa-list-head` | 0,1,0 | 5102 | 88 | gap | No |
| `.qx-fa-progress span` | 0,1,1 | 4879 | 3052 | display | Yes |
| `.qx-fa-search` | 0,1,0 | 5117 | 92 | width | No |
| `.sheet-box` | 0,1,0 | 1781, 2261 | 244 | border-radius | No |
| `.sheet-ov` | 0,1,0 | 1771 | 249 | align-items | No |
| `.surah-item .ar-name` | 0,2,0 | 4269, 4448, 5008 | 2335, 3062 | max-width, font-size | No |
| `.surah-item .mid b` | 0,2,1 | 4443 | 4162 | font-size | No |
| `.surah-meta` | 0,1,0 | 4613 | 6196 | gap | No |
| `.surah-meta .surah-meaning` | 0,2,0 | 4628 | 6200 | font-size | No |
| `.switch-btn` | 0,1,0 | 1066 | 281 | min-width | No |
| `.tbtn` | 0,1,0 | 771 | 1473, 1504 | width, height | No |
| `.tcount` | 0,1,0 | 795 | 1480 | font-size | No |
| `.ww-sheet .ww-ar` | 0,2,0 | 4269, 4321 | 147 | font-size | No |
| `.ww-sheet .ww-meaning` | 0,2,0 | 4312 | 151 | font-size | No |
| `:root` | 0,1,0 | 162, 3234, 3241 | 239 | --qx-content-max, --qx-gutter | No |
| `body > header` | 0,0,2 | 389 | 163, 340 | padding-top, padding-bottom, padding-left, padding-right | No |
| `body.inside-page .ayah` | 0,2,1 | 4993 | 5320, 5331, 5631 | padding | No |
| `main` | 0,0,1 | 852 | 222 | padding | No |
| `nav` | 0,0,1 | 2058 | 211, 350 | left, right, box-shadow | No |
| `nav button` | 0,0,2 | 2078 | 4074, 4169, 4690, 4735, 4764, 4773 | flex, flex-direction, justify-content, font-size | No |
| `nav button span` | 0,0,3 | 2104 | 175 | font-size | No |
| `nav button[data-m="quran"].on b` | 0,2,3 | 2140 | 159 | color | No |

## B. Complementary or same-value overlap

These selectors occur in both files but the merged declarations do not show a differing value for a shared property. They may intentionally split component structure across files; they are not automatic cleanup candidates.

| Selector | Specificity | settings.css lines | features.css lines |
|---|---:|---:|---:|
| `#app` | 1,0,0 | 864, 3039 | 227 |
| `#back` | 1,0,0 | 2652, 3237 | 373, 384, 394 |
| `.aotd-bn` | 0,1,0 | 4548, 4573 | 138 |
| `.ar-name` | 0,1,0 | 3388, 4269 | 132 |
| `.audio-bar .audio-bottom` | 0,2,0 | 5404 | 4710 |
| `.audio-status` | 0,1,0 | 3646 | 2519, 6183 |
| `.audio-top-actions button` | 0,1,1 | 3680 | 4679 |
| `.ayah .bn` | 0,2,0 | 3432, 4573 | 138 |
| `.ayah-actions > .icon-btn` | 0,2,0 | 3469 | 319 |
| `.ayah-actions > .star` | 0,2,0 | 3469 | 319 |
| `.ayah.hadith-local .hadith-source` | 0,3,0 | 4397 | 2047 |
| `.g-quick-toggle` | 0,1,0 | 2905 | 483 |
| `.hadith-item .ar` | 0,2,0 | 4269, 4357 | 1914 |
| `.header-btn` | 0,1,0 | 2652 | 269, 359, 373, 384, 394 |
| `.home-category-grid .home-tile` | 0,2,0 | 2540 | 3645 |
| `.home-tile` | 0,1,0 | 2202 | 3568, 3630, 4052 |
| `.home-tile .t-ic` | 0,2,0 | 1099, 2206 | 4304 |
| `.item` | 0,1,0 | 514 | 235, 4052 |
| `.mid b` | 0,1,1 | 549 | 5030 |
| `.mid small` | 0,1,1 | 553 | 5030 |
| `.note-box` | 0,1,0 | 740 | 138 |
| `.pp-result` | 0,1,0 | 1508 | 72 |
| `.quick-jump button` | 0,1,1 | 3773 | 4933 |
| `.qx-custom-copy-row input[type="checkbox"]` | 0,2,1 | 2772 | 2013 |
| `.qx-fa-controls .qx-fa-main-play` | 0,2,0 | 5230 | 3397 |
| `.qx-fa-row.current` | 0,2,0 | 5152 | 3403 |
| `.qx-fa-search input` | 0,1,1 | 11 | 4939 |
| `.qx-fa-topbar` | 0,1,0 | 5210 | 288 |
| `.qx-full-audio-page` | 0,1,0 | 5042 | 79 |
| `.qx-full-audio-page .qx-fa-controls` | 0,2,0 | 5558 | 4744 |
| `.qx-full-audio-page .qx-fa-progress` | 0,2,0 | 5482 | 4750 |
| `.qx-loc-search input` | 0,1,1 | 3253 | 4952 |
| `.qx-nm .qx-nm-back` | 0,2,0 | 4817 | 4514 |
| `.qx-sec-page .surah-list-heading` | 0,2,0 | 5014 | 4696 |
| `.qx-settings-card` | 0,1,0 | 5596 | 2154, 2359 |
| `.qx-view-btn` | 0,1,0 | 2311 | 4152 |
| `.qx-vw-grid .qx-row-go` | 0,2,0 | 2873 | 2677 |
| `.surah-item` | 0,1,0 | 4604, 4976 | 182, 4052 |
| `.surah-item .num` | 0,2,0 | 4434 | 187 |
| `body.inside-page .ayah .ar` | 0,3,1 | 4458, 4996 | 204, 5212 |
| `body.inside-page .ayah .bn` | 0,3,1 | 4462 | 6191 |
| `nav button[data-m="quran"] b::before` | 0,2,4 | 2129 | 155 |
| `nav::after` | 0,1,2 | 2157, 2173, 3059 | 306 |
| `nav::before` | 0,1,2 | 2157, 2166, 3062 | 300 |

## Recommended phased cleanup

1. **Phase 0 — protect current behavior:** Capture baseline screenshots and smoke tests at narrow mobile (360/380/420 px), standard mobile, tablet, desktop (900 px+), landscape-short viewport, Light/Dark/System themes, and Arabic/Bengali text scaling.
2. **Phase 1 — high-risk base conflicts:** Review the 12 base-conflict selectors first. Trace each selector to its HTML/JS usage and decide which file owns the component. Do not merge until the intended winning value is documented.
3. **Phase 2 — responsive overrides:** Review conditional conflicts by matching media/supports conditions. Preserve intentional breakpoints and orientation behavior; avoid moving a media rule into the base stylesheet.
4. **Phase 3 — complementary duplicates:** Consider consolidating only selectors whose declarations are genuinely one component's responsibility. Keep deliberate cross-file extensions if they improve separation.
5. **After every small batch:** Run `npm test`, `npm run validate:repo`, inspect browser console, and compare the baseline screenshots. On any visual regression, revert that batch before continuing.

## Priority review candidates

Start with selectors that have base conflicts and broad/shared UI impact: `.audio-bar`, `.ayah`, `.ayah .ar`, `.ac-chip.on`, `.g-menu-item`, `.pp-btn`, `.qx-btn`, `.qx-custom-copy-box`, `.qx-custom-copy-row`, `.qx-fa-progress span`, and `.ayah.hadith-local .no > .ayah-number`. This is a review order, not permission to delete either rule.

## Limitations

- This audit detects exact selector strings. It does not detect semantically overlapping selectors such as `.foo` vs `body .foo`, selector-list equivalence, inheritance effects, or computed styles in a browser.
- Specificity is syntactically estimated; browser DevTools remains authoritative for complex selectors and pseudo-classes.
- The scanner records at-rule context but does not fully evaluate whether two media/supports conditions intersect.
- No CSS was deleted, merged, reordered, or rewritten in this task.


## Phase 1 cleanup — 2026-12-18

The first cleanup batch reviewed all 12 base-conflict selectors and removed declarations from `css/settings.css` only where the later `css/features.css` rule already supplied the winning value under the audited load order. No rule was minified, compressed, or mass-merged.

- `.ac-chip.on`: removed the fully superseded base rule.
- `.audio-bar`: removed base background, border-top, and box-shadow; retained positioning and transition.
- `.ayah`: removed the superseded base max-width; retained card structure and spacing.
- `.ayah .ar`: removed the superseded base letter-spacing value.
- `.ayah.hadith-local .no > .ayah-number`: removed superseded flex, width, and justify-content declarations; retained min-width and other base styling.
- `.g-menu-item`: removed it from the shared `.surah-item` minimum-height rule; the later shared button-height rule remains authoritative.
- `.pp-btn`: removed the superseded base padding.
- `.qx-btn`: removed the superseded base padding and border-radius.
- `.qx-custom-copy-action`: removed the superseded base min-height.
- `.qx-custom-copy-box`: removed superseded base padding and gap.
- `.qx-custom-copy-row`: removed superseded base height, min-height, padding, and border.
- `.qx-fa-progress span`: removed the earlier `display: block`; the later explicit `display: none` remains unchanged.

`css/settings.css` remains normally formatted and readable. `sw.js` cache was bumped from `quranix-v2.0.386-r2` to `quranix-v2.0.386-r3` because the stylesheet is a core cached asset. Browser visual regression testing remains pending; this source cleanup is not a claim of runtime verification.


## Phase 2 declaration review — 2026-12-18

The 44 complementary/same-value selector overlaps were reviewed at declaration level against the current stylesheet order (settings.css before features.css). Most are complementary component extensions and were retained. Three base-context redundancies were confirmed and removed from settings.css only:

- .qx-vw-grid .qx-row-go: duplicate display: none; retained the later features.css rule.
- .qx-custom-copy-row input[type="checkbox"]: duplicate flex, width, height, and margin; retained the later rule, which also supplies padding, border, and accent-color.
- .qx-full-audio-page .qx-fa-progress: removed the selector from a shared flex: 0 0 auto rule while retaining the .qx-full-audio-page .qx-fa-time declaration; the later progress rule supplies the same flex value.

Other same-value overlaps in conditional contexts, grouped selectors, or rules with additional responsibilities were retained rather than mechanically removed. No browser/runtime visual regression is claimed. CSS formatting was preserved; no minification or mass rewriting was performed. The Service Worker cache was bumped from quranix-v2.0.386-r3 to quranix-v2.0.386-r4 because settings.css is a core cached asset.
