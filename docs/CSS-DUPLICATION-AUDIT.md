# CSS Duplicate Selector Audit

**Status:** stylesheet inventory refresh করা হয়েছে; full declaration-level duplicate review এখনো অসম্পূর্ণ। Selector match-কে duplicate ধরে কোনো rule মোছা হয়নি।

**Current base:** `main` (2026-12-22)  
**Runtime scope:** `index.html`-এ load হওয়া ৪৩টি stylesheet।  
**Repository inventory:** মোট ৪৪টি `.css` file; এর মধ্যে ৪৩টি `index.html`-এ load হয়। বাকি ১টি runtime cascade-এর বাইরে।

## Current split

- `src/styles/tokens.css` — font ও theme variables
- `src/styles/base.css`, `base-search.css`, `base-components.css`, `base-responsive.css` — মূল source order বজায় রেখে base UI layers
- `src/features/shared-ui.css`, `src/features/icon-map.css`, `src/styles/legacy/features-shared-final.css`
- `src/prayer-calendar/prayer-times/prayer-times.css`
- `src/prayer-calendar/hijri-calendar/hijri-calendar.css`
- `src/prayer-calendar/tasbih/tasbih.css`
- `src/library/tracker/tracker.css`
- `src/prayer-calendar/dua/dua.css`
- `src/quran/topics-dictionary/topics-dictionary.css`
- `src/settings/settings-panel.css`
- `src/home/dashboard-editor.css`
- `src/library/downloads/downloads.css`
- `src/ui/support.css`
- `src/features/features.css`, `features-shared-final.css`, `features-topic-overrides.css`, `features-final-overrides.css` — মূল source order বজায় রাখা feature/cross-feature layers
- `src/features/secondary.css`, `src/quran/quran-reader/quran-reader.css`, `src/ui/picker.css`, `src/prayer-calendar/reminders/reminders.css`, `src/settings/settings.css`, `src/library/library.css`


## Latest duplicate scan (2026-12-22)

**CSS split update:** `features.css`-এর শেষের shared-override block (old lines 1476–1533) `features-shared-final.css`-এ সরানো হয়েছে। নতুন ফাইলটি `index.html` ও `sw.js`-এ `features.css`-এর ঠিক পরে রাখা হয়েছে। Duplicate audit-এর selector conclusions বদলায়নি; বর্তমান `main`-এ runtime stylesheet সংখ্যা ৪৩।

আগের topic-only scan-এ তিনটি selector-এর declaration context যাচাই করা হয়েছিল। নতুন inventory-তে feature, shared UI, reader, base ও responsive layer-এ আরও বহু cross-file selector match দেখা গেছে। এই নতুন match-গুলো এখনো declaration-level review পায়নি; সেগুলোকে duplicate বা intentional—কোনোটিই ধরে নেওয়া হচ্ছে না।

| Selector | Files | Assessment |
|---|---|---|
| `.set-choice-control` | `settings-panel.css`, `settings.css` | `settings.css`-এ flex-basis/width 36% দিয়ে panel-এর 28% base width override করা হয়েছে। |
| `.qx-ptr` | `dashboard-editor.css`, `secondary.css` | `secondary.css`-এ sidebar-aware horizontal position override করা হয়েছে। |
| `.dl-btn` | `downloads.css`, `settings.css` | Download button-এর base appearance এবং settings context-এর sizing/layout declarations আলাদা। |

বর্তমান `main` যাচাই: `index.html`-এ ৪৩টি stylesheet load হয়; repository-তে ৪৪টি CSS file আছে। অতএব `surah/surah.css` একমাত্র runtime-এর বাইরে। উপরের তিনটি candidate-এর declaration আবার মিলিয়ে দেখা হয়েছে: `.set-choice-control`-এর ২৮% base-এর ওপর ৩৬% settings override, `.qx-ptr`-এর base positioning-এর ওপর sidebar-aware horizontal offset, এবং `.dl-btn`-এর base appearance-এর ওপর settings-context sizing—তিনটিই intentional cascade; কোনো redundant declaration প্রমাণিত হয়নি।

আগের scan পূর্ণ inventory ছিল না। বর্তমান inventory-তে `index.html`-এর ৪৩টি stylesheet অন্তর্ভুক্ত; কিন্তু সব repeated selector-এর declaration, specificity, source order এবং nested at-rule context এখনো exhaustively compare করা হয়নি। তাই candidate সংখ্যা duplicate count নয়।

## Next audit

১. বর্তমান ৪৩টি loaded stylesheet-এর selector inventory পুনরায় তৈরি ও সংরক্ষণ করতে হবে।  
২. একই selector দেখলেই duplicate ধরে মুছবে না; declaration, specificity, state এবং media/supports context তুলনা করতে হবে।  
৩. কেবল প্রমাণিত redundancy ছোট batch-এ consolidate করতে হবে।  
৪. প্রতিটি batch-এর পর static validation ও browser/Android visual regression করতে হবে।  
৫. `surah/surah.css`-এর load/reference status আলাদাভাবে যাচাই করতে হবে; loaded stylesheet-এর count-এ এটি যোগ করা যাবে না।

পুরোনো আট-file scan-এর counts ও line references ইচ্ছাকৃতভাবে এখানে পুনরাবৃত্তি করা হয়নি, কারণ সেগুলো বর্তমান source layout-এ আর নির্ভরযোগ্য নয়।

## Declaration-level review notes

নতুন ৪৩-file runtime scan-এ একই selector একাধিক stylesheet-এ পাওয়া গেলেও অধিকাংশ match আলাদা layer/context-এর কাজ করছে। উদাহরণ:

- **Base → shared UI override:** `body > header`, `.bar`, `.header-tools`, `.item`, `main`, `#app`, `.p3-grid`, `#gridPopupBox`, `.sheet-ov`, `.ac-ov`। Base layout-এর ওপর shared UI layer spacing, width বা alignment বদলায়; এগুলোকে সরাসরি duplicate বলা যাবে না।
- **Responsive/state override:** `nav`, `nav::before`, `nav::after`, `#controls`, `#gridDropdown`, `.modal-content`, `.sheet-box`, `.ac-box`, `.audio-bar.with-nav`, `body .audio-bar.with-nav`। এগুলোর কিছু viewport বা desktop sidebar অনুযায়ী বদলায়।
- **Reader/audio shared styling:** `.ayah .ar`, `.ayah .bn`, `.surah-item`, `.quick-jump`, `.qx-fa-controls`, `.qx-fa-search`, `.ww-sheet .ww-ar`, `.ww-sheet .ww-meaning`। Reader ও shared-ui stylesheet-এ typography, wrapping, size বা spacing আলাদা layer-এ আছে।
- **আগে যাচাইকৃত intentional override:** `.set-choice-control`, `.qx-ptr`, `.dl-btn`—আগের table-এর assessment অপরিবর্তিত।

কিছু match-এ একই declaration পুনরায় আছে (যেমন `.qx-global-search-field > .ms`-এর `flex: 0 0 auto`, এবং Surah metadata badge-এর font-size)। তবে selector-এর enclosing media/supports context ও source-order effect না মিলিয়ে এগুলো consolidate করা নিরাপদ নয়। এই পর্যায়ে কোনো CSS rule মুছিনি।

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
