import json
import sqlite3
import sys
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("Usage: python build_db.py INPUT.jsonl OUTPUT.sqlite3")

source = Path(sys.argv[1])
target = Path(sys.argv[2])
target.parent.mkdir(parents=True, exist_ok=True)

if target.exists():
    target.unlink()

conn = sqlite3.connect(target)
conn.execute("""
CREATE TABLE hadith (
    id TEXT PRIMARY KEY,
    collection TEXT NOT NULL,
    hadithnumber INTEGER NOT NULL,
    ar TEXT NOT NULL DEFAULT '',
    bn TEXT NOT NULL DEFAULT '',
    en TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL,
    UNIQUE(collection, hadithnumber)
)
""")
conn.execute("CREATE INDEX idx_hadith_collection_number ON hadith(collection, hadithnumber)")

count = 0
with source.open("r", encoding="utf-8") as stream:
    for line in stream:
        if not line.strip():
            continue
        record = json.loads(line)
        collection = record["collection"]
        number = int(record["hadithnumber"])
        def text_value(value):
            if isinstance(value, str):
                return value
            if isinstance(value, dict):
                return value.get("text", "") or ""
            return ""
        conn.execute(
            "INSERT INTO hadith VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                f"{collection}:{number}",
                collection,
                number,
                text_value(record.get("ar")),
                text_value(record.get("bn")),
                text_value(record.get("en")),
                json.dumps(record, ensure_ascii=False, separators=(",", ":")),
            ),
        )
        count += 1
        if count % 1000 == 0:
            conn.commit()
            print(f"Imported {count}", flush=True)

conn.commit()
conn.execute("ANALYZE")
conn.close()
print(f"Done: {count} records -> {target}")
