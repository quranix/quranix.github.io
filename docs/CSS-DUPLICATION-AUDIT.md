# CSS Duplicate Selector Audit

**Status:** declaration-level review সম্পূর্ণ (2026-12-25)। একই selector ও context-এ সবসময় override হওয়া ২০টি declaration মোছা হয়েছে।  

**Current base:** `main` (2026-12-25)  
**Runtime scope:** `index.html`-এ load হওয়া ৪৪টি stylesheet।  
**Repository inventory:** মোট ৪৫টি `.css` file; ৪৪টি `index.html`-এ load হয়, বাকি ১টি (`surah/surah.css`) runtime cascade-এর বাইরে।

## Current split

- `src/styles/tokens.css` — font ও theme variables
- `src/styles/base.css`, `base-search.css`, `base-components.css`, `base-responsive.css` — মূল source order বজায় রেখে base UI layers
- `src/features/shared-ui.css`, `src/features/icon-map.css`, `src/styles/overrides/shared-ui-refinements.css`
- `src/prayer-calendar/prayer-times.css`
- `src/prayer-calendar/hijri-calendar.css`
- `src/prayer-calendar/tasbih.css`
- `src/library/tracker.css`
- `src/prayer-calendar/dua.css`
- `src/quran/topics-dictionary.css`
- `src/settings/settings-panel.css`
- `src/home/dashboard-editor.css`
- `src/library/downloads.css`
- `src/ui/support.css`
- `src/features/features.css`, `shared-ui-refinements.css`, `feature-ui-overrides.css`, `app-component-overrides.css` — মূল source order বজায় রাখা feature/cross-feature layers
- `src/features/secondary.css`, `src/quran/quran-reader.css`, `src/ui/picker.css`, `src/prayer-calendar/reminders.css`, `src/settings/settings.css`, `src/library/library.css`


## Latest duplicate scan (2026-12-22)

**CSS split update:** `features.css`-এর শেষের shared-override block (old lines 1476–1533) `shared-ui-refinements.css`-এ সরানো হয়েছে। নতুন ফাইলটি `index.html` ও `sw.js`-এ `features.css`-এর ঠিক পরে রাখা হয়েছে। Duplicate audit-এর selector conclusions বদলায়নি; বর্তমান `main`-এ runtime stylesheet সংখ্যা ৪৪।

আগের topic-only scan-এ তিনটি selector-এর declaration context যাচাই করা হয়েছিল। নতুন inventory-তে feature, shared UI, reader, base ও responsive layer-এ আরও বহু cross-file selector match দেখা গেছে। এই নতুন match-গুলো এখনো declaration-level review পায়নি; সেগুলোকে duplicate বা intentional—কোনোটিই ধরে নেওয়া হচ্ছে না।

| Selector | Files | Assessment |
|---|---|---|
| `.set-choice-control` | `settings-panel.css`, `settings.css` | `settings.css`-এ flex-basis/width 36% দিয়ে panel-এর 28% base width override করা হয়েছে। |
| `.qx-ptr` | `dashboard-editor.css`, `secondary.css` | `secondary.css`-এ sidebar-aware horizontal position override করা হয়েছে। |
| `.dl-btn` | `downloads.css`, `settings.css` | Download button-এর base appearance এবং settings context-এর sizing/layout declarations আলাদা। |

বর্তমান refactor branch যাচাই: `index.html`-এ ৪৪টি stylesheet load হয়; repository-তে ৪৫টি CSS file আছে। অতএব `surah/surah.css` একমাত্র runtime-এর বাইরে। উপরের তিনটি candidate-এর declaration আবার মিলিয়ে দেখা হয়েছে: `.set-choice-control`-এর ২৮% base-এর ওপর ৩৬% settings override, `.qx-ptr`-এর base positioning-এর ওপর sidebar-aware horizontal offset, এবং `.dl-btn`-এর base appearance-এর ওপর settings-context sizing—তিনটিই intentional cascade; কোনো redundant declaration প্রমাণিত হয়নি।

আগের scan পূর্ণ inventory ছিল না। বর্তমান inventory-তে `index.html`-এর ৪৪টি stylesheet অন্তর্ভুক্ত; কিন্তু সব repeated selector-এর declaration, specificity, source order এবং nested at-rule context এখনো exhaustively compare করা হয়নি। তাই candidate সংখ্যা duplicate count নয়।

## Declaration-level review (2026-12-25)

- পদ্ধতি: ৪৪টি stylesheet load order-এ parse করে একই selector, property ও `@media`/`@supports` context-এ পরের declaration দিয়ে সবসময় হেরে যাওয়া declaration খোঁজা হয়েছে (`!important` ও fallback value বিবেচনায়)।
- ফল: `shared-ui.css` ১৬, `hijri-calendar.css` ২, `ayah-audio.css` ১, `feature-ui-overrides.css` ১টি declaration মোছা হয়েছে।
- যাচাই: ৩২০, ৩৬০, ৩৯০, ৪১২, ৭৬৮ ও ১২৮০px-এ প্রাথমিক DOM-এর নির্বাচিত computed style আগে-পরে একই। Popup, hover ও Android WebView আলাদা করে পরীক্ষা হয়নি।
- ভিন্ন selector বা ভিন্ন context-এর override-গুলো intentional cascade হিসেবে অক্ষত।

## Remaining module-boundary review

- `features.css`-এ shared UI, Home/Prayer/Hijri/Tracker/Hadith/Settings এবং audio-player block একাধিক cascade pass-এ ছড়ানো; একই topic-এর পরের override পরে এসেছে। Topic ধরে block একত্র করলে source order বদলাতে পারে।
- `base.css`-এ generic base, dialog/chips, list/card, grid-dropdown এবং button/help block আছে; এর কিছু অংশ ইতিমধ্যে `base-search.css`, `base-components.css` ও `base-responsive.css`-এ আলাদা হয়েছে।
- তাই পরবর্তী split কেবল contiguous block-এ করা যাবে এবং `index.html`-এ split files-এর অবস্থান original source order-এর ঠিক জায়গায় রাখতে হবে। Browser/PWA/APK visual regression ছাড়া cascade-sensitive extraction merge করা হবে না।


## Latest module split (2026-12-22)

- `src/home/home-layout.css` added for the contiguous Home hero/dashboard block. It is loaded immediately after `features.css` to preserve the former cascade position.
- `src/navigation/launch-handlers.js` added for PWA manifest shortcuts, public Surah deep links and share-target handling. It is loaded immediately after `navigation.js` and before `app-init.js`.
- Runtime stylesheet inventory is 43; repository CSS inventory is 44. The duplicate-selector audit conclusions were not changed by this file move.
- No CSS declarations were deleted or consolidated. After all extraction commits, `sw.js` was updated once (cache revision `r35`, new core assets) and `update.json` was regenerated once with exact Git blob byte sizes.
- JS syntax checks, CSS brace-balance checks, stylesheet/script load-order checks and launch-handler reference checks passed. Browser/PWA/APK regression remains pending.

- JS navigation split now also includes `src/navigation/back-navigation.js` for history and Back behavior, loaded immediately after `navigation.js`.
- The final service-worker core list includes `home-layout.css`, `back-navigation.js` and `launch-handlers.js`; the update manifest was refreshed once after all file moves.
