# Quranix Hadith API — Cloudflare Workers + D1

A Cloudflare Workers implementation of the Quranix Hadith API. The existing FastAPI service remains unchanged.

## Free-plan storage design

The published SQLite file is about 478 MiB. Cloudflare D1 Free currently allows 500 MB per database, 5 GB total account storage, and up to 10 databases. This implementation splits the six collections into six D1 databases. Confirm the imported size of each database; the original SQLite file size is not a guarantee of D1's final storage size.

Official limits: https://developers.cloudflare.com/d1/platform/limits/

## 1. Create six D1 databases

Create these databases in Cloudflare Dashboard, choosing the Free plan:
- quranix-bukhari
- quranix-muslim
- quranix-abudawud
- quranix-tirmidhi
- quranix-nasai
- quranix-ibnmajah

## 2. Connect this folder to GitHub

Repository: quranix/quranix.github.io
Branch: feature/hadith-api
Root directory: hadith-api/cloudflare

The Wrangler configuration points to worker.js.

## 3. Add six D1 bindings

In the Worker dashboard, open Settings -> Bindings -> Add -> D1 database.
Use these exact variable/database pairs:

| Binding | Database |
|---|---|
| BUKHARI_DB | quranix-bukhari |
| MUSLIM_DB | quranix-muslim |
| ABUDAWUD_DB | quranix-abudawud |
| TIRMIDHI_DB | quranix-tirmidhi |
| NASAI_DB | quranix-nasai |
| IBNMAJAH_DB | quranix-ibnmajah |

Deploy only after all six bindings have been configured.

## 4. Export the local SQLite database

On the Windows computer containing quranix_hadith.sqlite3, run:

    py export_for_d1.py "C:\Users\Dipu\OneDrive\Documents\quranix\quranix_phase5_output\quranix_hadith.sqlite3" ".\d1-export"

This creates one SQL file per collection, preserving duplicate records and original row IDs. The SQL files are generated locally and are not committed to GitHub.

## 5. Import the six SQL files

Install Node.js LTS if it is not already installed. In PowerShell:

    npx wrangler login
    npx wrangler d1 execute quranix-bukhari --remote --file .\d1-export\bukhari.sql
    npx wrangler d1 execute quranix-muslim --remote --file .\d1-export\muslim.sql
    npx wrangler d1 execute quranix-abudawud --remote --file .\d1-export\abudawud.sql
    npx wrangler d1 execute quranix-tirmidhi --remote --file .\d1-export\tirmidhi.sql
    npx wrangler d1 execute quranix-nasai --remote --file .\d1-export\nasai.sql
    npx wrangler d1 execute quranix-ibnmajah --remote --file .\d1-export\ibnmajah.sql

Check each database's storage usage after import. If any collection exceeds 500 MB, stop; do not retry by forcing the import. That collection will need to be split further.

## API endpoints

- GET /
- GET /health
- GET /collections
- GET /hadith?collection=bukhari&page=1&limit=20
- GET /hadith/{collection}/{number}
- GET /hadith/{collection}/{number}/grades
- GET /search?q=...&language=ar|bn|en|all

Omitting collection returns a combined list in the fixed collection order. Search supports Arabic, Bengali and English.

## Free-plan cautions

Cloudflare D1 Free currently includes 5 million rows read/day, 100,000 rows written/day, 5 GB total storage and 10 databases. The Worker Free request quota and D1 quotas are separate. Search uses LIKE and can scan many rows; monitor usage and add full-text search if public traffic requires it.
