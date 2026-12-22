# CSS Duplicate Selector Audit

**Status:** ২০২৬-১২-২২-এ ৪০টি stylesheet-এর final machine scan সম্পন্ন (নিচে "Final pass")। প্রমাণিত redundant declaration ১টি মোছা হয়েছে; ভিন্ন selector/context-এর match duplicate ধরা হয়নি। বাকি: PWA/APK visual regression ও `surah/surah.css` যাচাই।

**Current base:** `main` (2026-12-22)  
**Runtime scope:** `index.html`-এ load হওয়া ৪০টি stylesheet।  
**Repository inventory:** মোট ২৮টি `.css` file; `surah/surah.css` এই `index.html`-এ load হয় না, তাই runtime cascade audit-এর বাইরে।

## Current split

- `src/styles/tokens.css` — font ও theme variables
- `src/styles/base.css`, `base-search.css`, `base-components.css`, `base-responsive.css` — মূল source order বজায় রেখে base UI layers
- `src/features/shared-ui.css`, `src/features/icon-map.css`, `src/features/features-shared-final.css`
- `src/prayer-times/prayer-times.css`
- `src/hijri-calendar/hijri-calendar.css`
- `src/tasbih/tasbih.css`
- `src/tracker/tracker.css`
- `src/dua/dua.css`
- `src/topics-dictionary/topics-dictionary.css`
- `src/settings/settings-panel.css`
- `src/home/dashboard-editor.css`
- `src/downloads/downloads.css`
- `src/support/support.css`
- `src/features/features.css`, `features-shared-final.css`, `features-topic-overrides.css`, `features-final-overrides.css` — মূল source order বজায় রাখা feature/cross-feature layers
- `src/features/secondary.css`, `src/quran-reader/quran-reader.css`, `src/picker/picker.css`, `src/reminders/reminders.css`, `src/settings/settings.css`, `src/library/library.css`


## Latest duplicate scan (2026-12-22)

**CSS split update:** `features.css`-এর শেষের shared-override block (old lines 1476–1533) `features-shared-final.css`-এ সরানো হয়েছে। নতুন ফাইলটি `index.html` ও `sw.js`-এ `features.css`-এর ঠিক পরে রাখা হয়েছে। Duplicate audit-এর selector conclusions বদলায়নি; split-এর পর runtime stylesheet সংখ্যা ২৭।

আগের topic-only scan-এ তিনটি selector-এর declaration context যাচাই করা হয়েছিল। নতুন inventory-তে feature, shared UI, reader, base ও responsive layer-এ আরও বহু cross-file selector match দেখা গেছে। এই নতুন match-গুলো এখনো declaration-level review পায়নি; সেগুলোকে duplicate বা intentional—কোনোটিই ধরে নেওয়া হচ্ছে না।

| Selector | Files | Assessment |
|---|---|---|
| `.set-choice-control` | `settings-panel.css`, `settings.css` | `settings.css`-এ flex-basis/width 36% দিয়ে panel-এর 28% base width override করা হয়েছে। |
| `.qx-ptr` | `dashboard-editor.css`, `secondary.css` | `secondary.css`-এ sidebar-aware horizontal position override করা হয়েছে। |
| `.dl-btn` | `downloads.css`, `settings.css` | Download button-এর base appearance এবং settings context-এর sizing/layout declarations আলাদা। |

আগের scan পূর্ণ inventory ছিল না। বর্তমান inventory-তে `index.html`-এর ৪০টি stylesheet অন্তর্ভুক্ত; কিন্তু সব repeated selector-এর declaration, specificity, source order এবং nested at-rule context এখনো exhaustively compare করা হয়নি। তাই candidate সংখ্যা duplicate count নয়।

## Next audit

১–৩. সম্পন্ন (নিচের "Final pass")।  
৪. প্রতিটি batch-এর পর static validation ও browser/Android visual regression বাকি।  
৫. `surah/surah.css`-এর load/reference status আলাদাভাবে যাচাই করতে হবে; loaded stylesheet-এর count-এ এটি যোগ করা যাবে না।

পুরোনো আট-file scan-এর counts ও line references ইচ্ছাকৃতভাবে এখানে পুনরাবৃত্তি করা হয়নি, কারণ সেগুলো বর্তমান source layout-এ আর নির্ভরযোগ্য নয়।

## Declaration-level review notes

নতুন ৪০-file runtime scan-এ একই selector একাধিক stylesheet-এ পাওয়া গেলেও অধিকাংশ match আলাদা layer/context-এর কাজ করছে। উদাহরণ:

- **Base → shared UI override:** `body > header`, `.bar`, `.header-tools`, `.item`, `main`, `#app`, `.p3-grid`, `#gridPopupBox`, `.sheet-ov`, `.ac-ov`। Base layout-এর ওপর shared UI layer spacing, width বা alignment বদলায়; এগুলোকে সরাসরি duplicate বলা যাবে না।
- **Responsive/state override:** `nav`, `nav::before`, `nav::after`, `#controls`, `#gridDropdown`, `.modal-content`, `.sheet-box`, `.ac-box`, `.audio-bar.with-nav`, `body .audio-bar.with-nav`। এগুলোর কিছু viewport বা desktop sidebar অনুযায়ী বদলায়।
- **Reader/audio shared styling:** `.ayah .ar`, `.ayah .bn`, `.surah-item`, `.quick-jump`, `.qx-fa-controls`, `.qx-fa-search`, `.ww-sheet .ww-ar`, `.ww-sheet .ww-meaning`। Reader ও shared-ui stylesheet-এ typography, wrapping, size বা spacing আলাদা layer-এ আছে।
- **আগে যাচাইকৃত intentional override:** `.set-choice-control`, `.qx-ptr`, `.dl-btn`—আগের table-এর assessment অপরিবর্তিত।

কিছু match-এ একই declaration পুনরায় আছে (যেমন `.qx-global-search-field > .ms`-এর `flex: 0 0 auto`, এবং Surah metadata badge-এর font-size)। তবে selector-এর enclosing media/supports context ও source-order effect না মিলিয়ে এগুলো consolidate করা নিরাপদ নয়। ওই scan-এ কোনো CSS rule মুছিনি; পরের "Final pass" দেখুন।

## Final pass (2026-12-22)

৪০টি loaded stylesheet `index.html`-এর ক্রমে পার্স করা হয়েছে (২০৭৮টি rule, nested `@media`/`@supports` সহ)।

- **হুবহু একই rule (context, selector ও declaration মিলে) দুবার:** নেই।
- **একই context ও selector-এ পরে আবার লেখা declaration:** ১টি প্রমাণিত। `src/features/secondary.css`-এর `.qx-tfp-copy`-এ `overflow-wrap: anywhere` একই rule-এ দুবার ছিল; দ্বিতীয়টি মোছা হয়েছে। আরও ১টি fallback হতে পারে ভেবে (`dvh`, `var()`, `calc()` ইত্যাদি) ছাড়া হয়েছে।
- **ভিন্ন selector বা ভিন্ন context-এর match:** যাচাই করা যায়নি এবং duplicate ধরা হয়নি; উপরের তালিকা অনুযায়ী এগুলো layer override।
- **সীমা:** specificity-ভিত্তিক তুলনা (ভিন্ন selector একই element ধরলে) ও media-context ওভারল্যাপ মেশিনে প্রমাণ করা হয়নি। তাই "আর কোনো duplicate নেই" বলা যাবে না, শুধু "প্রমাণযোগ্য আর নেই"।

## Remaining module-boundary review

- `features.css`-এ shared UI, Home/Prayer/Hijri/Tracker/Hadith/Settings এবং audio-player block একাধিক cascade pass-এ ছড়ানো; একই topic-এর পরের override পরে এসেছে। Topic ধরে block একত্র করলে source order বদলাতে পারে।
- `base.css`-এ generic base, dialog/chips, list/card, grid-dropdown এবং button/help block আছে; এর কিছু অংশ ইতিমধ্যে `base-search.css`, `base-components.css` ও `base-responsive.css`-এ আলাদা হয়েছে।
- তাই পরবর্তী split কেবল contiguous block-এ করা যাবে এবং `index.html`-এ split files-এর অবস্থান original source order-এর ঠিক জায়গায় রাখতে হবে। Browser/PWA/APK visual regression ছাড়া cascade-sensitive extraction merge করা হবে না।
