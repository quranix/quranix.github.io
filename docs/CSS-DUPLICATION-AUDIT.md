# CSS Duplicate Selector Audit

**Status:** stylesheet inventory refresh করা হয়েছে; full declaration-level duplicate review এখনো অসম্পূর্ণ। Selector match-কে duplicate ধরে কোনো rule মোছা হয়নি।

**Current base:** `main` (2026-12-22)  
**Runtime scope:** `index.html`-এ load হওয়া ২৬টি stylesheet।  
**Repository inventory:** মোট ২৭টি `.css` file; `surah/surah.css` এই `index.html`-এ load হয় না, তাই runtime cascade audit-এর বাইরে।

## Current split

- `src/styles/tokens.css` — font ও theme variables
- `src/styles/base.css`, `base-search.css`, `base-components.css`, `base-responsive.css` — মূল source order বজায় রেখে base UI layers
- `src/features/shared-ui.css`, `src/features/icon-map.css`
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
- `src/features/features.css`, `features-topic-overrides.css`, `features-final-overrides.css` — মূল source order বজায় রাখা feature/cross-feature layers
- `src/features/secondary.css`, `src/quran-reader/quran-reader.css`, `src/picker/picker.css`, `src/reminders/reminders.css`, `src/settings/settings.css`, `src/library/library.css`


## Latest duplicate scan (2026-12-22)

আগের topic-only scan-এ তিনটি selector-এর declaration context যাচাই করা হয়েছিল। নতুন inventory-তে feature, shared UI, reader, base ও responsive layer-এ আরও বহু cross-file selector match দেখা গেছে। এই নতুন match-গুলো এখনো declaration-level review পায়নি; সেগুলোকে duplicate বা intentional—কোনোটিই ধরে নেওয়া হচ্ছে না।

| Selector | Files | Assessment |
|---|---|---|
| `.set-choice-control` | `settings-panel.css`, `settings.css` | `settings.css`-এ flex-basis/width 36% দিয়ে panel-এর 28% base width override করা হয়েছে। |
| `.qx-ptr` | `dashboard-editor.css`, `secondary.css` | `secondary.css`-এ sidebar-aware horizontal position override করা হয়েছে। |
| `.dl-btn` | `downloads.css`, `settings.css` | Download button-এর base appearance এবং settings context-এর sizing/layout declarations আলাদা। |

আগের scan পূর্ণ inventory ছিল না। বর্তমান inventory-তে `index.html`-এর ২৬টি stylesheet অন্তর্ভুক্ত; কিন্তু সব repeated selector-এর declaration, specificity, source order এবং nested at-rule context এখনো exhaustively compare করা হয়নি। তাই candidate সংখ্যা duplicate count নয়।

## Next audit

১. বর্তমান ২৬টি loaded stylesheet-এর selector inventory পুনরায় তৈরি ও সংরক্ষণ করতে হবে।  
২. একই selector দেখলেই duplicate ধরে মুছবে না; declaration, specificity, state এবং media/supports context তুলনা করতে হবে।  
৩. কেবল প্রমাণিত redundancy ছোট batch-এ consolidate করতে হবে।  
৪. প্রতিটি batch-এর পর static validation ও browser/Android visual regression করতে হবে।  
৫. `surah/surah.css`-এর load/reference status আলাদাভাবে যাচাই করতে হবে; loaded stylesheet-এর count-এ এটি যোগ করা যাবে না।

পুরোনো আট-file scan-এর counts ও line references ইচ্ছাকৃতভাবে এখানে পুনরাবৃত্তি করা হয়নি, কারণ সেগুলো বর্তমান source layout-এ আর নির্ভরযোগ্য নয়।
