# CSS Duplicate Selector Audit

**Status:** আগের ১০৪টি cross-file selector candidate ছিল আট-file stylesheet layout-এর প্রাথমিক lexical scan। CSS topic split-এর পর সেই সংখ্যা ও selector তালিকা বর্তমান layout-এর জন্য প্রযোজ্য নয়।

**Current base:** `main` at `391d39f73e93706d9d552d159d39ca3236693ef2`  
**Current scope:** `index.html`-এ load হওয়া ২১টি stylesheet।

## Current split

- `src/styles/tokens.css` — font ও theme variables
- `src/styles/base.css` — global base UI; আরও topic split বাকি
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
- `src/features/features.css` — অবশিষ্ট responsive ও cross-feature overrides; আরও split বাকি
- `src/features/secondary.css`, `src/quran-reader/quran-reader.css`, `src/picker/picker.css`, `src/reminders/reminders.css`, `src/settings/settings.css`, `src/library/library.css`

## Next audit

১. বর্তমান ২১টি stylesheet থেকে selector inventory নতুন করে তৈরি করতে হবে।  
২. একই selector দেখলেই duplicate ধরে মুছবে না; declaration, specificity, state এবং media/supports context তুলনা করতে হবে।  
৩. কেবল প্রমাণিত redundancy ছোট batch-এ consolidate করতে হবে।  
৪. প্রতিটি batch-এর পর static validation ও browser/Android visual regression করতে হবে।

পুরোনো আট-file scan-এর counts ও line references ইচ্ছাকৃতভাবে এখানে পুনরাবৃত্তি করা হয়নি, কারণ সেগুলো বর্তমান source layout-এ আর নির্ভরযোগ্য নয়।
