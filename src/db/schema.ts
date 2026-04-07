import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'

let db: Database.Database | null = null

export function getDatabase(): Database.Database {
  if (!db) {
    const dbPath = join(app.getPath('userData'), 'chargesound.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    initDatabase(db)
  }
  return db
}

function initDatabase(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS charge_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      event_type TEXT NOT NULL CHECK(event_type IN ('plug_in', 'unplug', 'low_battery', 'full_battery', 'suspend', 'resume')),
      battery_percent INTEGER,
      estimated_time TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_charge_events_timestamp ON charge_events(timestamp);
    CREATE INDEX IF NOT EXISTS idx_charge_events_type ON charge_events(event_type);
  `)
}

export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
  }
}
