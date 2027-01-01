CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, text TEXT NOT NULL, state TEXT NOT NULL, reply TEXT, reply_at INTEGER);
CREATE TABLE IF NOT EXISTS pages (name TEXT PRIMARY KEY, title TEXT NOT NULL, pos INTEGER NOT NULL, html TEXT NOT NULL); -- tools and demos, only served with a key
CREATE TABLE IF NOT EXISTS dictation (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, secs INTEGER NOT NULL); -- length only, never the sound or the words
CREATE TABLE IF NOT EXISTS pings (at INTEGER NOT NULL, who TEXT, ok INTEGER); -- when Claude was woken, to keep it under the limits
CREATE TABLE IF NOT EXISTS jobs (note_id INTEGER PRIMARY KEY, at INTEGER NOT NULL, veh TEXT NOT NULL, hours REAL, rate REAL, cost REAL, parts TEXT NOT NULL, found TEXT NOT NULL, back INTEGER NOT NULL DEFAULT 0, back_at INTEGER, back_text TEXT NOT NULL DEFAULT ''); -- time and cost on a note. back: 1 stayed fixed, 2 came back
CREATE TABLE IF NOT EXISTS readings (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, k TEXT NOT NULL, v REAL NOT NULL, u TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0); -- readings off trucks that run right. k: card:step, one or more
CREATE TABLE IF NOT EXISTS proof (note_id INTEGER PRIMARY KEY, v TEXT NOT NULL, clues TEXT NOT NULL, end TEXT NOT NULL); -- a finished job sent from the clue map: which clues, and which cause it was
CREATE TABLE IF NOT EXISTS marks (note_id INTEGER PRIMARY KEY, m INTEGER NOT NULL, at INTEGER NOT NULL); -- what he did with a message. 1 saved for later, 2 checked off. No row means new
CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, text TEXT NOT NULL, pos REAL NOT NULL, done INTEGER, card TEXT); -- card is a page name to open for that job. His list for the day, lowest pos first
CREATE TABLE IF NOT EXISTS day (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, pos REAL NOT NULL DEFAULT 0, truck TEXT NOT NULL DEFAULT '', said TEXT NOT NULL DEFAULT '', found TEXT NOT NULL DEFAULT '', did TEXT NOT NULL DEFAULT '', parts TEXT NOT NULL DEFAULT '', open TEXT NOT NULL DEFAULT '', hours REAL, travel REAL, done INTEGER NOT NULL DEFAULT 0); -- his end of day write-up, one row for each truck, last four only. day is Central time
CREATE TABLE IF NOT EXISTS clip (n INTEGER PRIMARY KEY, data TEXT NOT NULL); -- one video for Paul's page, cut in base64 pieces
-- In its own database, garage-asks, so the public website can never reach the notes:
-- CREATE TABLE asks (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, at INTEGER NOT NULL, text TEXT NOT NULL, answer TEXT, answer_at INTEGER, helped INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0);
-- Also in the ASKS database. Counts only, never who. cards holds the public copies of the guides.
-- CREATE TABLE hits (day TEXT NOT NULL, shop TEXT NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, shop, k));
-- CREATE TABLE links (code TEXT PRIMARY KEY, name TEXT NOT NULL, at INTEGER NOT NULL);
-- CREATE TABLE feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, shop TEXT NOT NULL, k TEXT NOT NULL, yes INTEGER NOT NULL, text TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
-- CREATE TABLE cards (name TEXT PRIMARY KEY, title TEXT NOT NULL, html TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notice (id INTEGER PRIMARY KEY, at INTEGER, text TEXT, link TEXT, until INTEGER); -- red box on the guest page
CREATE TABLE IF NOT EXISTS vault (id INTEGER PRIMARY KEY, at INTEGER, path TEXT, part INTEGER, text TEXT); -- research and build scripts, never shown on the site
-- Work orders (Dec 31): Paul's helper jobs, one tab of their own. At most 3 open (waiting or working) at a time.
CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, size TEXT, kind TEXT, text TEXT, state TEXT DEFAULT 'waiting', crew TEXT, status TEXT, link TEXT, updated INTEGER);
CREATE TABLE IF NOT EXISTS order_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER, at INTEGER, who TEXT, text TEXT);
-- Photos on notes (Dec 31): up to 3 per note, JPEG shrunk on the phone (which also drops GPS and other EXIF data). Private: only the note keys can fetch them.
CREATE TABLE IF NOT EXISTS photos (id INTEGER PRIMARY KEY AUTOINCREMENT, note_id INTEGER, at INTEGER, data TEXT);

CREATE TABLE IF NOT EXISTS owner_pages (name TEXT PRIMARY KEY, html TEXT NOT NULL, updated INTEGER);
CREATE TABLE IF NOT EXISTS deal (id INTEGER PRIMARY KEY, at INTEGER, who TEXT, text TEXT);
CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, who TEXT, at INTEGER, ok INTEGER, sent INTEGER, err TEXT);
CREATE TABLE IF NOT EXISTS push_state (k TEXT PRIMARY KEY, v INTEGER);
