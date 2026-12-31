# CSS Duplicate Selector Audit

**Historical review:** declaration-level review recorded on 2026-12-25. It removed 20 declarations that always lost to a later declaration in the same selector and context at that time.
**Current inventory baseline:** `early` — `a4b851974c54faccf8d4b628bb220a35a27247e4` (2026-12-31).
**Current scope:** 36 stylesheets linked by `index.html`; 37 CSS files in the repository. `surah/surah.css` is not linked and is outside the runtime cascade.

## Current runtime modules

The authoritative ordered list is in [CSS-SECTION-MAP.md](CSS-SECTION-MAP.md). The stylesheet inventory has changed since the 2026-12-25 declaration review, so its deletion counts and computed-style spot checks are historical results, not a claim that every current declaration has been re-audited.

## Historical declaration-level review (2026-12-25)

- Method: parse the 44 stylesheets then loaded in source order and identify declarations that always lost to a later declaration with the same selector, property and `@media`/`@supports` context; account for `!important` and fallback values.
- Result at that snapshot: 20 declarations removed — 16 in `shared-ui.css`, 2 in `hijri-calendar.css`, 1 in `ayah-audio.css`, and 1 in `ui-states.css`.
- Spot checks at 320, 360, 390, 412, 768 and 1280px found the selected initial-DOM computed styles unchanged.
- Popup, hover and Android WebView behavior were not separately tested.
- Cross-file matches with different selectors or contexts were retained unless redundancy was demonstrated.

## Known limitations

- The 2026-12-25 review is not an exhaustive audit of the current 2026-12-31 stylesheet inventory.
- A repeated selector is only a candidate: specificity, source order, media/supports conditions, pseudo-states and runtime-added classes can make declarations intentional.
- Do not delete or consolidate declarations based only on selector-name matches.
- Before another cleanup, rerun declaration-level analysis against the exact `index.html` load order and perform browser/PWA/Android regression checks.
