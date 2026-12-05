# Quranix — UI Detail Task Register

> Repository review: 2026-12-05  
> Scope: recent UI-fix tasks discussed separately from the main implementation roadmap. This register records only concrete tasks and the current evidence found in `main`. A feature's existence does not mean its requested visual behavior has been validated.

## Status key

- [x] Existing in source — no duplicate implementation should be added; verify visually if needed.
- [~] Partial / review required — related code exists, but the requested behavior or presentation is not fully established.
- [ ] Pending — requested implementation is not confirmed in the current source.
- [!] Validation required — source exists, but browser/device behavior has not been tested.

## Serial task list

1. [~] **Saved-card layout:** review the saved Ayah and Hadith card header/action alignment. The `.qx-saved` and `.qx-saved-hadith-actions` structures/styles already exist in `js/core.js` and `css/features.css`; only make scoped layout corrections if the requested no-wrap/inline arrangement is still absent.
2. [~] **Hadith quick actions:** the memorized-state toggle and quick-menu exist in `js/core.js`. Review the requested visible action arrangement (memorize + save/star + remaining actions) and labels; do not recreate the memorization logic.
3. [ ] **Surah title and Bismillah layout:** verify the Surah Arabic/Bengali title, divider and Bismillah order/spacing. Preserve the rule that Surah 1 and 9 do not display Bismillah.
4. [ ] **Word-by-word alignment:** review the word-by-word row alignment and spacing in the current reader; adjust only its existing rule.
5. [ ] **Hijri event icon fill:** apply the approved filled icon treatment only to Hijri New Year and Eid al-Adha event icons, plus the Hijri menu icon. Reuse the existing Islamic icon font/mapping; do not introduce substitute glyphs.
6. [ ] **Ayah action menu:** remove the outer border and tune padding/vertical spacing while preserving the existing actions and interaction.
7. [ ] **Bottom audio controls:** reduce only the excessive gap between controls; do not change play-button size, color or progress behavior.
8. [~] **Qur’an daily goal card:** `buildGoalCard()` already contains the “আজকের লক্ষ্য” heading and ৫/১০/২০ suggestions. Review the requested separate compact goal box and custom-value flow; retain existing validation and saved goal data.
9. [~] **Tracker habit suggestions:** suggestion-row CSS (`.trk-habit-suggestions`) exists in `css/features.css`, but the corresponding rendered suggestion UI was not located in the source search. Verify the JavaScript/render path before treating this as implemented.
10. [ ] **Donate/support spacing:** review the support/donate section and remove the unnecessary optional pill/tighten spacing only where the current markup confirms it is present.
11. [ ] **Tracker summary visualization:** review the current Tracker rendering. Target design is one circular ring composed of five category arcs, with a legend below and total count/percentage in the center. Preserve the existing category data and color palette; do not replace Tracker data/storage logic.
12. [x] **Ayah image download:** `openAyahCard` is already referenced by the Ayah action flow. Do not add a duplicate download action; verify the existing PNG export path if changes are requested.
13. [x] **Floating audio control:** `#audioFloat` markup and `.audio-float` / `.audio-float.with-nav` styles already exist. Do not add a second floating control.
14. [!] **Header logo visibility on inside pages:** inspect the existing page-specific logo rule and verify it in browser widths; do not add a duplicate hide rule if the current rule already works.

## Implementation notes

- Items marked [x] are already represented in the current source and should not be reimplemented.
- Items marked [~] need a focused source review before editing.
- Items marked [ ] remain pending until the relevant current HTML/JS/CSS has been inspected and the change is implemented.
- Item [!] is a validation task, not permission to alter the implementation pre-emptively.
- The generated Phase 1/2/3 ZIPs from the separate working session are not evidence of changes merged into this repository. Repository status must be determined from the current branch source and commit history.
- Do not add `!important`; preserve existing section markers, CSS rule order and JavaScript load order.
- Do not update `sw.js` until all source, style, data and asset changes are complete.
- No application code, runtime behavior, or Service Worker cache was changed by adding this task register.

15. [ ] **Gesture icon renderer:** In `js/apps.js`, `qxSetIco(name)` currently writes the literal placeholder `{{name}}` for every non-SVG icon instead of rendering a Material Symbols ligature. Replace this placeholder with the existing local Material Symbols icon element/font path; do not add another icon source or duplicate renderer. Keep the existing animation SVG behavior.
16. [ ] **Gesture icon mapping:** Verify the approved icon names for Swipe, Double Tap, Long Press, Pull to Refresh, and Home Long Press against the local `material-symbols-rounded.woff2` font. Use the intended glyphs (not alphabetic placeholders); keep all gesture icon definitions together in `js/apps.js`.
17. [!] **Gesture icon visual validation:** Recheck the Settings → Gestures & Animation rows on mobile, tablet, and desktop. Confirm that no letters/placeholders (such as the S/A/P/P appearance in the reported screenshot) are visible, each icon matches its label, and the animation icon remains intact. Record browser/device validation separately from source implementation.

