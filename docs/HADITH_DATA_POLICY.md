# Quranix Hadith Data Policy (Draft)

Status: implementation policy draft. This document does not certify any hadith or grant redistribution rights to third-party datasets.

## 1. Record preservation

- A source record is retained when it has a stable source record ID, even if Arabic, Bengali, or English text is missing.
- Missing language fields are represented as empty/null values and surfaced in the UI; they must not cause the entire record to be dropped.
- A record without Arabic text is not eligible to act as an Arabic-matn matching anchor.
- Preserve the upstream raw record and its source identifier. Do not overwrite source text with a translation from another edition.

## 2. Grade and authenticity model

Keep the following concepts separate:

1. **Collection identity**: Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i, or Ibn Majah.
2. **Upstream grade label**: the exact raw grade string and ID supplied by the dataset.
3. **Quranix normalized grade**: a controlled category such as `sahih`, `hasan`, `daif`, `mawdu`, `munkar`, `unknown`, or `non_marfu`.
4. **Verification status**: whether a named grading authority/source and an edition-specific reference have been independently recorded.

Never infer that every record in a Sunan collection is Sahih from the collection title. Bukhari and Muslim are Sahih collections, but edition identity and record alignment still need to be preserved.

### Conservative source-label handling

The KafelaNetwork dataset at pinned revision `e7bdd85` exposes values including:

- `সহিহ হাদিস`
- `সহিহ লিগাইরিহি`
- `হাসান হাদিস`
- `হাসান সহিহ`
- `দুর্বল হাদিস`
- `খুবই দুর্বল`
- `জাল হাদিস`
- `মুনকার`
- `শায`
- `নির্ণীত নয়`
- `সহিহ মাওকুফ`
- `সহিহ মাকতু`

These are **upstream labels**, not independently established Quranix verdicts. Preserve `grade_id`, `grade`, `grade_color`, `note`, dataset revision, and source URL as provenance. Do not treat color or numeric grade ID as an authentication standard.

For a conservative `sahih_only` mode:
- Include a record only when Quranix has an explicit verification record identifying the grading authority/source, edition, reference, and verdict.
- Do not automatically promote upstream `সহিহ হাদিস` or `সহিহ লিগাইরিহি` labels to independently verified Sahih.
- Do not include `হাসান সহিহ` without a documented, explicit policy decision.
- Exclude Hasan, Da'if, Mawdu', Munkar, Shadh, unknown/ungraded, and non-Marfu' (Mawquf/Maqtu') records from the default Prophetic Sahih-only result set.
- Keep excluded records in the database; filtering must not delete data.

A source-labeled view may be offered separately, clearly named (for example, `source_grade=sahih`), and must not be presented as Quranix independent authentication.

## 3. Suggested provenance fields

At minimum, retain:

- `source_name`, `source_url`, `source_revision`
- `source_record_id`, `source_collection`, `source_chapter`
- `raw_grade_id`, `raw_grade_label`, `raw_grade_note`
- `normalized_grade`, `verification_status`
- `grading_authority`, `grading_reference`, `grading_edition`, `verified_at`
- `ar`, `bn`, `en` as nullable text fields, with per-language source/edition metadata

Do not overwrite the raw source grade when adding Quranix verification.

## 4. Arabic matn matching for translation enrichment

Hadith numbers are not globally stable across publishers, editions, and datasets. Never attach a translation using the hadith number alone.

Matching should proceed in stages:

1. Retain original Arabic text.
2. Build a comparison form that removes tashkeel and tatweel, normalizes whitespace and punctuation, and applies only documented Arabic character equivalences.
3. Attempt exact normalized matn matching within the expected collection/context.
4. For non-exact matches, generate candidates using token similarity and compare narrator, chapter/topic, and matn segment boundaries.
5. Require human review for partial, reordered, abridged, combined, or multi-narration records.
6. Store match method, score, reviewer, and source provenance. Do not silently merge uncertain matches.

A matching hash is an index aid, not proof of identity. Keep both raw Arabic and normalized comparison text.

## 5. API behavior

- `sahih_only=true` must filter by Quranix verification records, not by collection name, grade color, or unreviewed upstream labels.
- Unknown or unverified records are excluded from strict `sahih_only` responses, but remain available when no strict filter is requested.
- Return raw and normalized grade information plus verification provenance where available.
- Preserve pagination totals after filtering and expose language availability (for example, `has_ar`, `has_bn`, `has_en`).
- Offline packages must use the same canonical filtering semantics as the online API.

## 6. Rights and redistribution

The inspected KafelaNetwork revision `e7bdd85` did not expose a root `LICENSE`, `LICENSE.md`, `COPYING`, or `COPYING.txt` file. Until the repository owner confirms reuse and redistribution terms, treat this dataset as an integration/reference source only; do not assume it can be repackaged or redistributed by Quranix.

## 7. Current known limitations

- The existing offline-package flow still fetches KafelaNetwork chapter JSON directly. The frontend now requests Worker `GET /collections` and displays per-collection total record counts as connection metadata only.
- The merged Cloudflare Worker source exposes `/`, `/health`, `/collections`, `/hadith`, `/hadith/{collection}/{number}`, `/hadith/{collection}/{number}/grades`, and `/search`. Its current implementation does not implement the documented `sahih_only=true` filter; it must not be treated as a strict Sahih-only API.
- The configured frontend Worker URL has not been live-verified in this environment. Online hadith text/search is intentionally not enabled until the deployed API implements and confirms the strict Quranix verification filter. The collection counts are total published rows, not Sahih-only counts.
- The language audit found 363 Bengali-empty records and 298 English-empty records across 27,169 records; 239 lack both Bengali and English.
- A sample of upstream chapter-one data showed mixed grade labels in the Sunan collections and at least one Abu Dawud row without Arabic text. This is a sample, not a complete six-book grade audit.
- No production D1 writes or translation-enrichment writes are authorized or claimed by this document.
