import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'database.db');

const globalForDb = globalThis;

const db = globalForDb.sqliteDb || new Database(dbPath);

db.pragma('foreign_keys = ON');

globalForDb.sqliteDb = db;

export default db;
