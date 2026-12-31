# Quran data provenance and redistribution review

**Review date:** 2026-12-16  
**Repository file:** `data/quran-data.js`  
**Payload attribution currently embedded:** `অনুবাদ: মুহিউদ্দীন খান (Muhiuddin Khan) · সূত্র: alquran.cloud`

This note records what can be established from the current payload and the upstream publishers' public terms. It does not claim legal clearance.

## 1. Current payload and editions

The current `data/quran-data.js` is a single `window.QURAN` JSON payload with 114 surah metadata entries, Arabic text arrays, Bengali text arrays and the attribution string above.

Git history shows the current single-file data payload was first added to this repository in commit `673668770f4ffb6c2242c2946412c98d0145ef4a` on 2026-11-17. That initial repository snapshot already contains the same attribution string; the commit does not preserve an upstream source file, edition identifier, retrieval record or license grant.

The embedded attribution identifies the Bengali translator and the immediate API/source service, but does not identify:
- the exact Arabic edition identifier/version;
- the precise upstream file/snapshot or retrieval date;
- the Bengali translation edition revision or its source file hash;
- the rights holder's written permission for redistributing the Bengali translation inside a public GitHub repository and downloadable app.

AlQuran Cloud's public credits page lists Muhiuddin Khan among Bengali translators. Its API documentation identifies `quran-uthmani` as the default Arabic edition and documents edition-based endpoints. These facts make `quran-uthmani` and `bn.bengali` plausible identifiers for the present dataset, but the embedded payload does not prove that both exact identifiers were used to generate this file. Do not silently promote that inference to verified provenance.

## 2. Arabic text: upstream terms

AlQuran Cloud's Terms and Conditions (last updated 13 November 2026; checked 17 December 2026) state that Quran text may be used, stored and shown, must be kept exactly with its diacritics and spelling, and should credit its source when republished. The same terms say translations remain copyright of their translators; republishers should credit the translator, but AlQuran Cloud does not provide express written authorization for specific use cases. This is not a blanket redistribution license for the Bengali translation.

Tanzil's Quran text license separately permits verbatim copying/distribution and use in websites/apps, requires source attribution and a link to Tanzil, and prohibits changing the text. This license applies only if the exact Arabic payload is confirmed to be the Tanzil text covered by that license. The current app attribution alone does not establish this.

## 3. Bengali translation: redistribution blocker

Tanzil lists the Bengali translation by Muhiuddin Khan. Tanzil's translation terms say translations are for non-commercial purposes only; other use requires permission from the translator or publisher. The terms also say redistribution of the listed translations on another website is not allowed unless direct permission is granted by the Tanzil Project.

AlQuran Cloud's terms say a republished translation must credit its translator, but also state that translations remain copyright of translators and that AlQuran Cloud does not grant express written authorization for a specific use case. Attribution alone is therefore not evidence of redistribution permission.

**Decision:** Quranix is intended to be free and non-commercial, but the Bengali text is committed to a public repository and bundled into a distributable app. Non-commercial use alone does not resolve Tanzil's separate redistribution restriction. Until written permission or a clearly applicable license is obtained from the relevant rights holder/publisher (and the exact source chain is confirmed), do not claim that Bengali redistribution is cleared. Task 02 remains open.

## 4. Required evidence before closing provenance task

- [ ] Confirm the exact Arabic edition identifier and upstream source snapshot used for the current Arabic array.
- [ ] Confirm whether the Bengali array is exactly Tanzil `bn.bengali`, AlQuran Cloud's mirror, or another source; record edition/revision and retrieval date.
- [ ] Obtain written permission covering public repository hosting, downloadable PWA/APK distribution, offline storage and any modifications/corrections needed for corrupted characters; or replace the Bengali data with an edition carrying compatible redistribution terms.
- [ ] Preserve permission/license text, source URLs, retrieval timestamps and cryptographic hashes of the unmodified upstream snapshots.
- [ ] Ensure required attribution and source links appear in the app and in the distributed data notices.
- [ ] Only then mark provenance and redistribution as verified.

## 5. Public source references

- AlQuran Cloud API documentation: https://alquran.cloud/api
- AlQuran Cloud credits: https://alquran.cloud/credits
- AlQuran Cloud terms and conditions: https://alquran.cloud/terms-and-conditions
- Tanzil translation catalogue and terms: https://tanzil.net/trans/
- Tanzil Quran text license: https://tanzil.net/docs/Text_License
- Tanzil Bengali translation change log: https://tanzil.net/trans/log/bn.bengali

## 6. Important distinction

The 2026-12-16 source audit found 114 surahs and 6,236 aligned Arabic/Bengali entries. A previous repair pass reported 19 exact-match Bengali fragment repairs and zero remaining known malformed markers. The original 27-entry repair set has since been recovered from Git history and all 27 corrected entries were verified against current main (see section 7). These are structural/repair observations, not proof that the entire Bengali translation is complete, textually authoritative, or legally redistributable; a clean, licensed upstream snapshot comparison remains open.


## 7. Historical 27-entry corruption repair audit

The previously referenced 27-entry repair set is recoverable from Git history:

- Pre-repair snapshot: commit `a62d202e35debfba4472aa321394343186e5e491`.
- Repair commit: `1d1294646c80e4c2c6e96e71be9a0dc7513ad7df` (message: “Repair 27 corrupted Bengali Quran ayah strings”).
- The commit changes exactly 27 Bengali ayah strings. Comparing the parent snapshot with the repair commit reproduces the exact 27-entry set.
- Comparing the repaired snapshot with the `main` snapshot used for that historical audit confirmed all 27 entries remained in corrected form. 23 entries are byte-for-byte unchanged from the repair commit; 4 entries have later wording/spacing refinements at 22:3, 23:68, 28:46 and 30:18. No entry has reverted to its pre-repair corrupted form.

| Surah:Ayah | Surah:Ayah | Surah:Ayah |
|---|---|---|
| 2:230 | 3:33 | 3:125 |
| 5:9 | 6:83 | 10:83 |
| 11:40 | 12:76 | 13:4 |
| 16:7 | 16:44 | 17:59 |
| 20:59 | 20:96 | 22:3 |
| 23:68 | 23:71 | 23:88 |
| 24:55 | 28:40 | 28:46 |
| 28:71 | 30:18 | 47:4 |
| 51:34 | 52:48 | 82:19 |

**Scope of this verification:** this establishes historical repair provenance and that current data retains those repairs. It does not establish that the entire Bengali translation matches a clean, licensed upstream snapshot. Task 01's full source-to-source comparison therefore remains open until exact source/version and redistribution permission are confirmed.


## 8. Terms re-check — 2026-12-17

The live primary-source pages were rechecked on 2026-12-17:

- AlQuran Cloud terms, last updated 2026-11-13: Quran text may be stored/displayed but must remain unchanged; translations remain the translators' copyright; attribution is required when republishing; AlQuran Cloud expressly says it does not give written authorization for specific use cases. This supports use of the Arabic text subject to its exactness/source conditions, but does not clear the Bengali translation for bundled redistribution.
- Tanzil translation terms: Bengali Muhiuddin Khan is listed, translations are non-commercial only, and redistribution on another website is prohibited unless Tanzil Project gives direct permission. A free/non-commercial app therefore does not by itself satisfy the separate redistribution condition.

Primary-source pages: https://alquran.cloud/terms-and-conditions (updated 2026-11-13); https://tanzil.net/trans/ (checked 2026-12-17).

**Outcome unchanged:** no permission was found in the repository or the checked public terms that clearly authorizes Quranix to bundle and redistribute this exact Bengali translation in a public GitHub repository, offline PWA and APK. Do not close Task 02 or generate a new bundled translation snapshot until the rights holder/publisher grants written permission or a compatible licensed edition is selected.

## 9. Live upstream comparison fingerprints — 2026-12-19

A CI comparison fetched the live AlQuran Cloud edition endpoints and verified the raw response byte counts and SHA-256 hashes before comparing their ayah text with the current `data/quran-data.js`.

| Dataset | Edition ID | Snapshot bytes | SHA-256 | Exact matches | Whitespace-only | Text mismatches |
|---|---|---:|---|---:|---:|
| Arabic | `quran-uthmani` | 2,109,200 | `0df03e1d6da4fc8138208fec1688f2b416f0dd4ebbd514179f3e5e0fbaf4195f` | 6,235 | 1 (1:1) | 0 |
| Bengali | `bn.bengali` | 2,870,230 | `1f77ff20c1b1fcbef24fbab1265257fe34dc035934a876ccd11221272333218a` | 6,185 | 0 | 51 |

The comparison classified the Arabic 1:1 difference as whitespace-only; it found zero NFC-only matches and zero permitted first-ayah basmala-prefix cases. Bengali had 51 text mismatches, so the source comparison exited non-zero. This is a diagnostic result, not an instruction to overwrite the app data: differences must be reviewed against the actual intended edition, correction history and redistribution permission before any text is changed.

The raw upstream JSON files were used only inside the CI runner and were not committed or uploaded as public artifacts. This avoids publishing another copy of the Bengali translation while its redistribution permission remains unresolved. The hashes identify the fetched responses but do not, by themselves, preserve a reproducible source snapshot. A rights-cleared and safely retainable source snapshot is still needed to close Tasks 01–03.

Unicode-only diagnostics on the Bengali mismatches show several unexpected upstream code points in the returned translation, including U+A9A3 (Javanese letter DA MAHAPRANA), U+07A6 (Thaana ABAFILI), U+02E6 (modifier letter high tone bar), U+06E6 (Arabic small yeh), U+0360 (combining double tilde) and U+003F (question mark). These observations do not establish whether the API edition is corrupt or differs from the intended edition; they do establish that blindly copying the API response into Quranix would be unsafe. Review each affected ayah against a rights-cleared authoritative source.

The 51 Bengali mismatches also have a useful historical intersection: all 27 ayahs in the recovered 2026-11 corruption-repair set are among these 51 mismatches; the other 24 are outside that historical repair set (2:138, 3:97, 3:156, 4:11, 5:64, 6:99, 6:151, 7:181, 9:28, 9:86, 11:79, 16:5, 17:111, 18:95, 22:41, 24:60, 26:211, 27:19, 27:64, 37:35, 40:3, 46:15, 59:23, 65:6). This does not prove that all 27 app forms are correct or that the other 24 are errors; it shows that `bn.bengali` cannot be treated as a drop-in canonical master without an ayah-by-ayah source review.

No content in `data/quran-data.js` was changed by this comparison.


## 10. Cross-check of the 24 additional Bengali differences — 2026-12-19

A second publicly accessible copy was inspected: `fawazahmed0/quran-api`, file `editions/ben-muhiuddinkhan.json`, ref `1`. Its edition metadata identifies Muhiuddin Khan and names Tanzil as the source. This is therefore a derivative mirror of the same translation lineage, not an independent authoritative translation or a rights grant.

The 24 ayahs outside the historical 27-entry repair set were compared against the current Quranix Bengali strings. **0 of 24 were byte-for-byte exact** against this mirror. The differences are not reliable evidence that Quranix is wrong: the mirror itself contains visibly malformed sequences in several entries (for example literal fragments resembling `?2480;`, `?2470;` and other broken character substitutions), as well as apparent spelling/spacing defects. Other differences may be punctuation, spacing, orthography or genuine wording variation and cannot be classified from this mirror alone.

**Audit decision:** no changes were made to `data/quran-data.js`. Do not copy this mirror into Quranix or use it as a correction authority. The result strengthens the need for a clean, directly obtained Tanzil source snapshot with its checksum and edition/revision metadata, followed by a rights review. Tanzil's published terms still restrict redistribution of its listed translations on another website unless direct permission is granted; this cross-check does not alter Task 02's unresolved status.

Source records checked: [fawazahmed0/quran-api edition metadata and file](https://github.com/fawazahmed0/quran-api/blob/1/editions.json), [Muhiuddin Khan edition JSON](https://github.com/fawazahmed0/quran-api/blob/1/editions/ben-muhiuddinkhan.json), and [Tanzil translation terms/catalogue](https://tanzil.net/trans/). The mirror's reported source is Tanzil; it should not be counted as an independent second witness.


## 11. Direct comparison with Tanzil's own Bengali file — 2026-12-19

The developer downloaded the Bengali translation file directly from Tanzil's translations repository and compared it with the Bengali array in `data/quran-data.js`. The raw file was used only for this comparison and was not committed.

| Item | Value |
|---|---|
| File header | ID `bn.bengali`, translator Muhiuddin Khan, Last Update April 30, 2011, Source Tanzil.net |
| Size / lines | 2,157,534 bytes; 6,236 ayah lines plus a short trailer |
| SHA-256 | `175697eaa9b0106bb96ecb388ff145f02a9bceb82e70e2ec879cc227b8bc0a1a` |
| Exact matches | 6,185 |
| Whitespace-only | 0 |
| Text differences | 51 |

- The file carries no licence text beyond the source line.
- The 51 differing ayahs are the same 51 listed in section 9. The damaged characters therefore exist in Tanzil's own file and were not introduced by AlQuran Cloud.
- 27 of the 51 contain unexpected code points. The other 24 contain ASCII fragments (a `?` followed by digits and `;`) that resemble damaged numeric character references. In many of them the digits match the Bengali code point of the letter in the Quranix form (for example 2480 is U+09B0), which is consistent with the repaired text.
- This was checked by pattern only. Cases that are not entity fragments (for example 3:156, 6:99, 7:181, 11:79, 37:35) have repaired forms that are not independently verified.
- Result: the Bengali array is derived from Tanzil `bn.bengali`, with the 51 repairs above. No change was made to `data/quran-data.js`.
- Redistribution permission is unchanged and still open (section 3). A permission request was sent through the Tanzil website contact form on 2026-12-19; no reply is recorded yet. Keep the reply, with its date, as written evidence.


## 12. Current provenance and permission status — 2026-12-31

### Arabic payload
- The generation script requests AlQuran Cloud edition ID `quran-uthmani` from `https://api.alquran.cloud/v1/quran/quran-uthmani`.
- The 2026-12-19 captured response was 2,109,200 bytes, SHA-256 `0df03e1d6da4fc8138208fec1688f2b416f0dd4ebbd514179f3e5e0fbaf4195f`. Comparison: 6,235 exact ayah matches, one whitespace-only difference (1:1), zero text mismatches.
- Attribution identifies AlQuran Cloud as the immediate API provider and `quran-uthmani` as the edition. The original editorial/source lineage is not independently established by this evidence.
- AlQuran Cloud terms (last updated 2026-11-13) allow Quran text to be used, stored and shown if kept exactly unchanged, including diacritics and spelling, and credited when republished. The same terms disclaim express written authorization for specific use cases. Follow the exactness and attribution conditions; do not infer a broader blanket license.
- Tanzil's text license is separate. Do not attribute this payload to Tanzil under that license unless its exact source lineage is confirmed.

### Bengali payload and bundled redistribution
- App attribution: Muhiuddin Khan · source: AlQuran Cloud. The retained direct-source record identifies Tanzil file `bn.bengali`, translator Muhiuddin Khan, last update 2011-04-30, source Tanzil.net; 2,157,534 bytes, SHA-256 `175697eaa9b0106bb96ecb388ff145f02a9bceb82e70e2ec879cc227b8bc0a1a`.
- Direct comparison (2026-12-19): 6,185 exact matches and 51 text differences. Describe the bundled array as Tanzil `bn.bengali`-derived with historical repairs, not an untouched upstream copy.
- AlQuran Cloud credits list Muhiuddin Khan, but its terms say translations remain the copyright of translators/reciters and it gives no express written authorization for specific use cases. Attribution is not redistribution permission.
- Tanzil translation terms say translations are for non-commercial purposes, other use requires permission from translator/publisher, and redistribution on another website is prohibited unless direct permission is granted by Tanzil Project. Bundling in a public repository, offline PWA and APK is redistribution; free/non-commercial status does not remove that separate restriction.
- Section 11 records a Tanzil contact-form permission request on 2026-12-19. No written reply or permission grant is present in the repository evidence reviewed here. This does not prove no reply exists elsewhere; permission cannot currently be verified.

### Audit conclusion
1. Arabic: immediate provider, edition ID, endpoint, snapshot fingerprint, comparison and attribution are documented. Original editorial lineage is not independently established. Public AlQuran Cloud terms permit unchanged use/display subject to their conditions.
2. Bengali: translator, upstream file ID/date, source, fingerprint, repair history and attribution are documented. Written permission for bundled redistribution is **not verified**.
3. Do not add a license, claim legal clearance, or alter Quran text based on attribution, free availability, an API response or a derivative mirror. Keep G3 task 2 open until written permission covering public repository hosting and PWA/APK/offline distribution is recorded, or a demonstrably compatible translation is selected.

Primary terms rechecked 2026-12-31:
- AlQuran Cloud Terms: https://alquran.cloud/terms-and-conditions
- AlQuran Cloud Credits: https://alquran.cloud/credits
- Tanzil translation terms: https://tanzil.net/trans/
- Tanzil Quran text license (separate): https://tanzil.net/docs/Text_License
