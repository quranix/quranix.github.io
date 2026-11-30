"""Export Quranix SQLite data into one D1-compatible SQL file per collection.
Usage: py export_for_d1.py INPUT.sqlite3 OUTPUT_DIRECTORY
Uses SQLite rowid as a stable import key, so duplicate hadith numbers are preserved.
"""
import sqlite3, sys
from pathlib import Path

COLLECTIONS = ("bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah")

def sql_string(value):
    if value is None: return "NULL"
    return "'" + str(value).replace("'", "''") + "'"

def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: py export_for_d1.py INPUT.sqlite3 OUTPUT_DIRECTORY")
    source, outdir = Path(sys.argv[1]), Path(sys.argv[2])
    outdir.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(f"file:{source}?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    required = {"collection","hadithnumber","ar","bn","en","data"}
    actual = {r["name"] for r in conn.execute("PRAGMA table_info(hadith)")}
    if required - actual:
        raise SystemExit("Missing columns: " + ", ".join(sorted(required-actual)))
    schema = ("CREATE TABLE IF NOT EXISTS hadith (id INTEGER PRIMARY KEY, collection TEXT NOT NULL, "
              "hadithnumber INTEGER NOT NULL, ar TEXT NOT NULL DEFAULT '', bn TEXT NOT NULL DEFAULT '', "
              "en TEXT NOT NULL DEFAULT '', data TEXT NOT NULL);\\n"
              "CREATE INDEX IF NOT EXISTS idx_hadith_number_id ON hadith (hadithnumber, id);\\n")
    total = 0
    for collection in COLLECTIONS:
        target, count = outdir / (collection + ".sql"), 0
        with target.open("w", encoding="utf-8", newline="\\n") as out:
            out.write(schema)
            rows = conn.execute("SELECT rowid AS source_rowid,collection,hadithnumber,ar,bn,en,data FROM hadith WHERE collection=? ORDER BY rowid",(collection,))
            for r in rows:
                values = (str(int(r["source_rowid"])),sql_string(r["collection"]),str(int(r["hadithnumber"])),
                          sql_string(r["ar"]),sql_string(r["bn"]),sql_string(r["en"]),sql_string(r["data"]))
                statement = "INSERT INTO hadith (id,collection,hadithnumber,ar,bn,en,data) VALUES ("+",".join(values)+");\\n"
                if len(statement.encode("utf-8")) >= 100000:
                    raise SystemExit(f"Row {r['source_rowid']} exceeds D1 SQL statement limit")
                out.write(statement); count += 1
        total += count
        print(f"{collection}: {count:,} rows; {target.stat().st_size:,} bytes")
    conn.close()
    print(f"Total exported: {total:,} rows")

if __name__ == "__main__": main()
