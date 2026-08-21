const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "mic_event.db");

const db = new Database(dbPath);

// ======================================================
// SQLITE CONFIGURATION
// ======================================================

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 10000");

// ======================================================
// USERS
// ======================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT NOT NULL,

        email TEXT NOT NULL UNIQUE,

        password TEXT NOT NULL,

        role TEXT NOT NULL
            CHECK(role IN ('organizer', 'attendee')),

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// ======================================================
// EVENTS
// ======================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        event_code TEXT NOT NULL UNIQUE,

        name TEXT NOT NULL,

        date TEXT NOT NULL,

        venue TEXT DEFAULT '',

        capacity INTEGER NOT NULL
            CHECK(capacity > 0),

        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// ======================================================
// REGISTRATIONS
// ======================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        event_id INTEGER NOT NULL,

        attendee_id INTEGER NOT NULL,

        qr_token TEXT NOT NULL UNIQUE,

        registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        checked_in INTEGER NOT NULL DEFAULT 0
            CHECK(checked_in IN (0, 1)),

        checkin_time DATETIME NULL,

        qr_expires_at TEXT NULL,

        last_qr_refresh DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY(event_id)
            REFERENCES events(id)
            ON DELETE CASCADE,

        FOREIGN KEY(attendee_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        UNIQUE(event_id, attendee_id)
    );
`);

// ======================================================
// INDEXES
// ======================================================

db.exec(`
    CREATE INDEX IF NOT EXISTS idx_reg_event
    ON registrations(event_id);

    CREATE INDEX IF NOT EXISTS idx_reg_attendee
    ON registrations(attendee_id);

    CREATE INDEX IF NOT EXISTS idx_reg_qr
    ON registrations(qr_token);

    CREATE INDEX IF NOT EXISTS idx_reg_checked
    ON registrations(checked_in);

    CREATE INDEX IF NOT EXISTS idx_events_date
    ON events(date);
`);

console.log("SQLite database ready:", dbPath);

module.exports = db;