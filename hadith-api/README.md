# Quranix Hadith API

FastAPI backend for the published Quranix hadith dataset.

## Endpoints

- `GET /` API information
- `GET /health` health and database availability
- `GET /collections` collection names and published counts
- `GET /hadith?collection=bukhari&page=1&limit=20` paginated list
- `GET /hadith/{collection}/{number}` one published hadith
- `GET /hadith/{collection}/{number}/grades` grading metadata
- `GET /search?q=...&language=ar|bn|en|all` text search
- `GET /docs` interactive OpenAPI documentation

Supported collection IDs: `bukhari`, `muslim`, `abudawud`, `tirmidhi`, `nasai`, `ibnmajah`.

## Dataset setup

The source JSONL is intentionally not committed to GitHub. Keep it in private/restricted storage and place the generated SQLite database at:

`/var/data/quranix_hadith.sqlite3`

Set `QURANIX_DB_PATH` if using another location. See `build_db.py` to build the SQLite file from the published JSONL.

## Deploy

This directory is configured for Render using the repository-root `render.yaml`.
