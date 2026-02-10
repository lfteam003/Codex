import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { env } from '../config/env';

const dbDir = path.dirname(env.DATABASE_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(env.DATABASE_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS email_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_email TEXT NOT NULL,
    subject TEXT,
    email_text TEXT NOT NULL,
    order_id TEXT,
    order_details_json TEXT,
    ai_response TEXT NOT NULL,
    decision TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);
