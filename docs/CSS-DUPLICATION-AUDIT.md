# CSS Duplicate Selector Audit

**Status:** আগের ১০৪টি cross-file selector candidate ছিল আট-file stylesheet layout-এর প্রাথমিক lexical scan। CSS topic split-এর পর সেই সংখ্যা ও selector তালিকা বর্তমান layout-এর জন্য প্রযোজ্য নয়।

**Current base:** `main` at `391d39f73e93706d9d552d159d39ca3236693ef2`  
**Current scope:** `index.html`-এ load হওয়া ২১টি stylesheet।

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

Topic CSS-এর নির্বাচিত cross-file scan-এ তিনটি selector একাধিক stylesheet-এ পাওয়া গেছে। Declaration পরীক্ষা করে এগুলোকে intentional cascade override হিসেবে চিহ্নিত করা হয়েছে; redundant duplicate হিসেবে delete করা হয়নি।

| Selector | Files | Assessment |
|---|---|---|
| `.set-choice-control` | `settings-panel.css`, `settings.css` | `settings.css`-এ flex-basis/width 36% দিয়ে panel-এর 28% base width override করা হয়েছে। |
| `.qx-ptr` | `dashboard-editor.css`, `secondary.css` | `secondary.css`-এ sidebar-aware horizontal position override করা হয়েছে। |
| `.dl-btn` | `downloads.css`, `settings.css` | Download button-এর base appearance এবং settings context-এর sizing/layout declarations আলাদা। |

এই scan পূর্ণ ২৬-file selector inventory নয়; base, reader, picker এবং feature override layers-এর সব selector pair exhaustive ভাবে compare করা হয়নি। তাই এই তিনটি result-কে complete duplicate count বলা যাবে না।

## Next audit

১. বর্তমান ২১টি stylesheet থেকে selector inventory নতুন করে তৈরি করতে হবে।  
২. একই selector দেখলেই duplicate ধরে মুছবে না; declaration, specificity, state এবং media/supports context তুলনা করতে হবে।  
৩. কেবল প্রমাণিত redundancy ছোট batch-এ consolidate করতে হবে।  
৪. প্রতিটি batch-এর পর static validation ও browser/Android visual regression করতে হবে।

পুরোনো আট-file scan-এর counts ও line references ইচ্ছাকৃতভাবে এখানে পুনরাবৃত্তি করা হয়নি, কারণ সেগুলো বর্তমান source layout-এ আর নির্ভরযোগ্য নয়।
