# Surah intros — review log (21 Dec 2026)

## Status
- All 114 surahs now have a published `intro` in `data/surah-intros.json` (drafts for 3–114 were moved into `intro`; no `draft` field is left).
- Every page lists its sources (quran.com, alquran.cloud, and the hadith link where one exists).
- Revelation type and ayah count in every intro match `data/quran-data.js` (checked by script, 0 mismatches).
- Hadith links were checked by the owner on sunnah.com (21 Dec 2026). If one is found wrong later, remove that source and its sentence from the intro, then regenerate.

## File locations
- The generator reads `data/surah-intros.json`.
- `node scripts/generate-surah-pages.mjs` builds `surah/N-slug.html`, `surah/index.html`, `sitemap.xml`; `surah.css` is hand-kept.
- Page file names are `N-slug.html` (example `1-al-fatihah.html`). The slug is stored in `data/surah-intros.json` and must not change after publishing.
- No app file changed, so `sw.js` CACHE and `update.json` stay as they are.

## Hadith links (sunnah.com/<id>, verified)
Check first (least sure):

| Surah | Link id |
|---|---|
| 3 | muslim:804a |
| 18 | muslim:809a |
| 87, 88 | muslim:878a |
| 33 | bukhari:4782 |
| 34 | bukhari:4800 |
| 54 | bukhari:3636 |
| 92 | bukhari:4945 |

Then the rest:

| Surah | Link id |
|---|---|
| 5 | bukhari:45 |
| 6, 31 | bukhari:32 |
| 7 | bukhari:764 |
| 14 | bukhari:1369 |
| 19 | muslim:2135 |
| 24 | bukhari:4750 |
| 32, 76 | bukhari:891 |
| 38 | bukhari:1069 |
| 40 | bukhari:3678 |
| 49 | bukhari:4845 |
| 50, 54 | muslim:891 |
| 52 | bukhari:765 |
| 53 | bukhari:1067 |
| 60 | bukhari:3007 |
| 62 | bukhari:936 |
| 63 | bukhari:4900 |
| 71 | bukhari:4920 |
| 72 | bukhari:773 |
| 74 | bukhari:4 |
| 85 | muslim:3005 |
| 87, 91 | bukhari:705 |
| 93 | bukhari:4950 |

Earlier batches, same check: 1 (bukhari:756, muslim:394a), 96 (bukhari:3), 112–114 (bukhari:5013, bukhari:5017).

## Notes
- Surah 76 is Madani and 83 is Meccan per alquran.cloud; intros say "disputed" where scholars differ. The page header type comes from `data/quran-data.js`.
- Surah 28: the old man of Madyan is not named Shu'ayb (the ayah gives no name).
- Surah 44: scholars differ on the meaning of the smoke; the intro says so.
- No in-app link to `/surah/`: these pages are not part of the app or APK bundle, so a link would break in the APK. The sitemap covers search discovery.

Only step left: the owner submits `sitemap.xml` in Search Console.
## Source audit — completed (21 Dec 2026)

### Hadith reference audit
- Checked all **34 distinct Sunnah.com URLs**, representing **41 hadith source entries** across the surah metadata.
- For each reference, checked that the Sunnah.com page resolves to the stated collection/number and that its displayed report supports the adjacent intro claim.
- The six previously pending distinct references are now checked: Muslim 878a (Surahs 87–88), Bukhari 4782 (33), Bukhari 4800 (34), Bukhari 3636 (54), Bukhari 4945 (92), and Bukhari 765 (52).
- These six references match the attached claims: Muslim 878a names both Surahs 87 and 88 in the Friday/`Id prayer; Bukhari 4782 concerns the naming of Zayd ibn Harithah; Bukhari 4800 explains Qur'an 34:23; Bukhari 3636 reports the splitting of the moon; Bukhari 4945 comments on Qur'an 92:5–10; Bukhari 765 reports recitation of Surah At-Tur in Maghrib.
- Bukhari 705 is also correctly linked to the recommendation to recite Surahs 87, 91, or 92 for a congregation that includes the elderly, weak, and those with needs. It does not say the Prophet personally recited all three in that incident; the Surah 87 claim of actual Friday/`Id recitation is separately supported by Muslim 878a.

### Attribution corrections retained
- Surah 7 / Bukhari 764: Marwan bin Al-Hakam is the narrator; the report quotes Zayd bin Thabit's statement.
- Surah 40 / Bukhari 3678: Urwa ibn Az-Zubair is the narrator; the report concerns what he asked/heard from Abdullah ibn Amr. The intro's description of Abu Bakr defending the Prophet using the believing man from Pharaoh's family is supported by the report.

### Structural consistency check
- All 114 JSON entries have a matching generated HTML page.
- Every source URL and source label in the JSON is present in its corresponding HTML page: **0 mismatches**.
- The metadata contains 41 Sunnah.com source entries and 34 distinct Sunnah.com URLs (not 39 entries as stated in the earlier draft of this log).

### Scope and limitation
This audit checks the cited Sunnah.com references and whether their displayed reports support the specific nearby claims. It is not an independent grading of hadith authenticity beyond the collections' own classification, nor a full scholarly review of every Quranic historical or exegetical statement in all 114 introductions.
