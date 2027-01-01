import { DatabaseSync } from 'node:sqlite';
import { properties } from './catalog.js';

export function openDatabase(path) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL,
      neighborhood TEXT NOT NULL, type TEXT NOT NULL, price REAL NOT NULL CHECK(price > 0),
      beds INTEGER NOT NULL, baths INTEGER NOT NULL, area INTEGER NOT NULL,
      image TEXT NOT NULL, featured INTEGER NOT NULL DEFAULT 0, description TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS properties_city ON properties(city);
    CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      message TEXT NOT NULL, property_id TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
  if (!db.prepare('SELECT name FROM migrations WHERE name = ?').get('seed-properties-v1')) {
    const insert = db.prepare('INSERT OR IGNORE INTO properties VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    db.exec('BEGIN');
    try {
      for (const p of properties) insert.run(p.id,p.name,p.city,p.neighborhood,p.type,p.price,p.beds,p.baths,p.area,p.image,Number(p.featured),p.description);
      db.prepare('INSERT INTO migrations VALUES (?)').run('seed-properties-v1');
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  return db;
}
export function serializeProperty(row) {
  return { ...row, featured: Boolean(row.featured) };
}
