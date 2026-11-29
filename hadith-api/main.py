import json
import os
import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

DB_PATH = Path(os.getenv("QURANIX_DB_PATH", "/var/data/quranix_hadith.sqlite3"))
APP_VERSION = "0.1.0"

app = FastAPI(
    title="Quranix Hadith API",
    version=APP_VERSION,
    description="Search the published Arabic, Bengali and English hadith dataset.",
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


def connect():
    if not DB_PATH.exists():
        raise HTTPException(
            status_code=503,
            detail="Hadith database is not installed yet. Set up QURANIX_DB_PATH.",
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
    return {
        "status": "ok",
        "database_ready": DB_PATH.exists(),
        "database_path_configured": str(DB_PATH),
    }


@app.get("/collections")
def collections():
    counts = {}
    if DB_PATH.exists():
        with closing(connect()) as conn:
            rows = conn.execute(
                "SELECT collection, COUNT(*) AS total FROM hadith GROUP BY collection"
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
    with closing(connect()) as conn:
        where = " WHERE collection = ?" if collection else ""
        args = (collection,) if collection else ()
        total = conn.execute("SELECT COUNT(*) FROM hadith" + where, args).fetchone()[0]
        rows = conn.execute(
            "SELECT data FROM hadith" + where +
            " ORDER BY collection, hadithnumber LIMIT ? OFFSET ?",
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
        row = conn.execute(
            "SELECT data FROM hadith WHERE collection = ? AND hadithnumber = ?",
            (collection, number),
        ).fetchone()
    if row is None:
        raise HTTPException(404, "Hadith not found or not published")
    return decode(row)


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
    clauses = []
    params = []
    for col in columns:
        clauses.append(f"{col} LIKE ?")
        params.append(f"%{q}%")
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
            "SELECT data FROM hadith WHERE " + where +
            " ORDER BY collection, hadithnumber LIMIT ? OFFSET ?",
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
    record = get_hadith(collection, number)
    return {
        "collection": collection,
        "hadithnumber": number,
        "grades": record.get("grades_all_versions", []),
        "primary_grade_status": record.get("primary_grade_status"),
        "aggregate_grade_status": record.get("aggregate_grade_status"),
    }
