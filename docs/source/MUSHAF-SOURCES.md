# Quranix Mushaf text sources

Quranix uses the text-based 15-line page datasets from DigitalKhatt:

- Indo-Pak: `quran_text_indopak_15.ts` — 610 pages, 9,131 lines.
- New Madinah: `quran_text_madina.ts` — 604 pages, 9,046 lines.

Source files:
- https://github.com/DigitalKhatt/digitalkhatt-js/blob/main/apps/site-angular/src/app/services/quran_text_indopak_15.ts
- https://github.com/DigitalKhatt/digitalkhatt-js/blob/main/apps/site-angular/src/app/services/quran_text_madina.ts

The source repository is MIT-licensed; see `../licence/DigitalKhatt-MIT-LICENSE.txt`.

Mushaf fonts:
- DigitalKhatt IndoPak Variable — SIL Open Font License 1.1.
- DigitalKhatt New Madina Variable — SIL Open Font License 1.1.

The corresponding copyright and OFL notices are included in `../licence/`.

Offline behavior:
- Indo-Pak text (`data/mushaf-indopak-15.json`) and font are Service Worker lazy assets: they are cached on first use, then available offline when that cache entry is retained.
- Madinah text and font are not added to the Service Worker cache. They are fetched only after the user explicitly downloads the Madinah Mushaf from Download Manager, then stored in the existing `quranix-content` IndexedDB database.

Noorani reader font:
- `assets/fonts/noorehuda.ttf` is the NooreHuda font from Noor-e-Hidayat.
- The source website states that the font is free to download and use, requests acknowledgement, and says there is no copyright notice. See `../licence/NooreHuda-source-notice.txt`.
- This font is a separate Arabic reader-font option; Mushaf layouts continue using their own DigitalKhatt fonts.
