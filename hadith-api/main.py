import hashlib
import json
import os
import sqlite3
import threading
import urllib.request
from contextlib import closing
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

DB_PATH = Path(
    os.getenv("QURANIX_DB_PATH")
    or os.getenv("DB_PATH")
    or "/tmp/quranix_hadith.sqlite3"
)
DB_DOWNLOAD_URL = os.getenv(
    "QURANIX_DB_URL",
    "https://github.com/quranix/quranix.github.io/releases/download/hadith-data-v1/quranix_hadith.sqlite3",
)
DB_SHA256 = "62d5ed5f604175743327518ea187be1fc07c166f4045d84803dcb91e7799d5f2"
APP_VERSION = "1.0.0"

_download_state = {"status": "checking", "error": None}
_download_lock = threading.Lock()

app = FastAPI(
    title="Quranix Hadith API",
    version=APP_VERSION,
    description="Published Arabic, Bengali and English hadith from six collections.",
)

origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "*").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

COLLECTIONS = {
    "bukhari": "Sahih al-Bukhari",
    "muslim": "Sahih Muslim",
    "abudawud": "Sunan Abi Dawud",
    "tirmidhi": "Jami at-Tirmidhi",
    "nasai": "Sunan an-Nasa'i",
    "ibnmajah": "Sunan Ibn Majah",
}


def _valid_database(path: Path) -> bool:
    if not path.is_file():
        return False
    try:
        with sqlite3.connect(f"file:{path}?mode=ro", uri=True) as conn:
            check = conn.execute("PRAGMA quick_check").fetchone()[0]
            total = conn.execute("SELECT COUNT(*) FROM hadith").fetchone()[0]
        return check == "ok" and total == 27169
    except (sqlite3.Error, OSError):
        return False


def _download_database():
    with _download_lock:
        if _valid_database(DB_PATH):
            _download_state.update(status="ready", error=None)
            return
        _download_state.update(status="downloading", error=None)
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        temp_path = DB_PATH.with_name(DB_PATH.name + ".download")
        digest = hashlib.sha256()
        try:
            request = urllib.request.Request(
                DB_DOWNLOAD_URL,
                headers={"User-Agent": "Quranix-Hadith-API/1.0"},
            )
            with urllib.request.urlopen(request, timeout=60) as response, open(temp_path, "wb") as output:
                while True:
                    chunk = response.read(1024 * 1024)
                    if not chunk:
                        break
                    output.write(chunk)
                    digest.update(chunk)
            if digest.hexdigest() != DB_SHA256:
                raise RuntimeError("Downloaded database SHA-256 does not match the published release asset")
            if not _valid_database(temp_path):
                raise RuntimeError("Downloaded SQLite database failed integrity or record-count validation")
            os.replace(temp_path, DB_PATH)
            _download_state.update(status="ready", error=None)
        except Exception as exc:
            try:
                temp_path.unlink(missing_ok=True)
            except OSError:
                pass
            _download_state.update(status="error", error=str(exc))


@app.on_event("startup")
def start_database_download():
    threading.Thread(target=_download_database, daemon=True).start()


def connect():
    if not _valid_database(DB_PATH):
        raise HTTPException(
            status_code=503,
            detail={
                "message": "Hadith database is not ready",
                "database_status": _download_state["status"],
            },
        )
    conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    return conn


def decode(row):
    return json.loads(row["data"])


@app.get("/")
def root():
    return {
        "name": "Quranix Hadith API",
        "version": APP_VERSION,
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
def health():
    ready = _valid_database(DB_PATH)
    total = 27169 if ready else 0
    return {
        "status": "ok" if ready else _download_state["status"],
        "database_ready": ready,
        "total_hadith": total,
        "database_error": _download_state["error"],
    }


@app.get("/collections")
def collections():
    with closing(connect()) as conn:
        rows = conn.execute(
            "SELECT collection, COUNT(*) AS total "
            "FROM hadith GROUP BY collection ORDER BY collection"
        ).fetchall()
    counts = {r["collection"]: r["total"] for r in rows}
    return [
        {"id": key, "name": name, "published_hadith": counts.get(key, 0)}
        for key, name in COLLECTIONS.items()
    ]


@app.get("/hadith")
def list_hadith(
    collection: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    if collection and collection not in COLLECTIONS:
        raise HTTPException(400, "Unknown collection")
    offset = (page - 1) * limit
    where = " WHERE collection = ?" if collection else ""
    args = (collection,) if collection else ()
    with closing(connect()) as conn:
        total = conn.execute(
            "SELECT COUNT(*) FROM hadith" + where, args
        ).fetchone()[0]
        rows = conn.execute(
            "SELECT data FROM hadith" + where
            + " ORDER BY collection, hadithnumber, id LIMIT ? OFFSET ?",
            (*args, limit, offset),
        ).fetchall()
    return {
        "page": page,
        "limit": limit,
        "total": total,
        "results": [decode(r) for r in rows],
    }


@app.get("/hadith/{collection}/{number}")
def get_hadith(collection: str, number: int):
    if collection not in COLLECTIONS:
        raise HTTPException(404, "Collection not found")
    with closing(connect()) as conn:
        rows = conn.execute(
            "SELECT data FROM hadith "
            "WHERE collection = ? AND hadithnumber = ? ORDER BY id",
            (collection, number),
        ).fetchall()
    if not rows:
        raise HTTPException(404, "Hadith not found or not published")
    results = [decode(r) for r in rows]
    return {
        "collection": collection,
        "hadithnumber": number,
        "count": len(results),
        "results": results,
    }


@app.get("/search")
def search(
    q: str = Query(..., min_length=2, max_length=200),
    language: str = Query("all", pattern="^(all|ar|bn|en)$"),
    collection: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    if collection and collection not in COLLECTIONS:
        raise HTTPException(400, "Unknown collection")
    fields = {"ar": "ar", "bn": "bn", "en": "en"}
    columns = [fields[language]] if language != "all" else ["ar", "bn", "en"]
    clauses = [f"{col} LIKE ?" for col in columns]
    params = [f"%{q}%"] * len(columns)
    where = "(" + " OR ".join(clauses) + ")"
    if collection:
        where += " AND collection = ?"
        params.append(collection)
    offset = (page - 1) * limit
    with closing(connect()) as conn:
        total = conn.execute(
            "SELECT COUNT(*) FROM hadith WHERE " + where, params
        ).fetchone()[0]
        rows = conn.execute(
            "SELECT data FROM hadith WHERE " + where
            + " ORDER BY collection, hadithnumber, id LIMIT ? OFFSET ?",
            (*params, limit, offset),
        ).fetchall()
    return {
        "query": q,
        "language": language,
        "page": page,
        "limit": limit,
        "total": total,
        "results": [decode(r) for r in rows],
    }


@app.get("/hadith/{collection}/{number}/grades")
def get_grades(collection: str, number: int):
    records = get_hadith(collection, number)["results"]
    return {
        "collection": collection,
        "hadithnumber": number,
        "count": len(records),
        "results": [
            {
                "grades": record.get("grades", []),
                "grades_all_versions": record.get("grades_all_versions", []),
                "primary_grade_status": record.get("primary_grade_status"),
                "aggregate_grade_status": record.get("aggregate_grade_status"),
            }
            for record in records
        ],
    }
