CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, text TEXT NOT NULL, state TEXT NOT NULL, reply TEXT, reply_at INTEGER);
CREATE TABLE IF NOT EXISTS pages (name TEXT PRIMARY KEY, title TEXT NOT NULL, pos INTEGER NOT NULL, html TEXT NOT NULL); -- tools and demos, only served with a key
CREATE TABLE IF NOT EXISTS dictation (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, secs INTEGER NOT NULL); -- length only, never the sound or the words
CREATE TABLE IF NOT EXISTS pings (at INTEGER NOT NULL); -- when Claude was woken, to keep it under the limits
