CREATE TABLE IF NOT EXISTS hadith (
  id INTEGER PRIMARY KEY,
  collection TEXT NOT NULL,
  hadithnumber INTEGER NOT NULL,
  ar TEXT NOT NULL DEFAULT '',
  bn TEXT NOT NULL DEFAULT '',
  en TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hadith_number_id ON hadith (hadithnumber, id);
