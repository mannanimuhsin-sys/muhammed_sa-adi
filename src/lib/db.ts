import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { hashPassword } from "./auth";

const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = path.join(DATA_DIR, "portfolio.db");

let dbInstance: DatabaseSyncType | null = null;

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function initSchema(db: DatabaseSyncType) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      password_version INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      full_name_en TEXT NOT NULL DEFAULT '',
      full_name_ml TEXT NOT NULL DEFAULT '',
      designation_en TEXT NOT NULL DEFAULT '',
      designation_ml TEXT NOT NULL DEFAULT '',
      short_intro TEXT NOT NULL DEFAULT '',
      official_photo_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS biography (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      full_name TEXT NOT NULL DEFAULT '',
      date_of_birth TEXT NOT NULL DEFAULT '',
      birthplace TEXT NOT NULL DEFAULT '',
      native_place TEXT NOT NULL DEFAULT '',
      family_background TEXT NOT NULL DEFAULT '',
      general_education TEXT NOT NULL DEFAULT '',
      islamic_education TEXT NOT NULL DEFAULT '',
      teachers_mentors TEXT NOT NULL DEFAULT '',
      qualifications TEXT NOT NULL DEFAULT '',
      teaching_career TEXT NOT NULL DEFAULT '',
      religious_activities TEXT NOT NULL DEFAULT '',
      organizational_responsibilities TEXT NOT NULL DEFAULT '',
      achievements TEXT NOT NULL DEFAULT '',
      additional_notes TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      album_id INTEGER REFERENCES gallery_albums(id) ON DELETE SET NULL,
      image_url TEXT NOT NULL,
      allow_download INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      section TEXT NOT NULL CHECK (section IN ('class', 'dars', 'college')),
      title TEXT NOT NULL,
      youtube_url TEXT NOT NULL,
      youtube_id TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'General',
      thumbnail_url TEXT NOT NULL DEFAULT '',
      video_date TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS college_info (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      college_name TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      introduction TEXT NOT NULL DEFAULT '',
      history TEXT NOT NULL DEFAULT '',
      objectives TEXT NOT NULL DEFAULT '',
      educational_activities TEXT NOT NULL DEFAULT '',
      academic_programmes TEXT NOT NULL DEFAULT '',
      contact_info TEXT NOT NULL DEFAULT '',
      contact_name TEXT NOT NULL DEFAULT '',
      contact_role TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS dars_info (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      logo_url TEXT NOT NULL DEFAULT '',
      banner_url TEXT NOT NULL DEFAULT '',
      dars_name TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      admission_status TEXT NOT NULL DEFAULT '',
      features_text TEXT NOT NULL DEFAULT '',
      organization_name TEXT NOT NULL DEFAULT '',
      contact_name TEXT NOT NULL DEFAULT '',
      contact_role TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS college_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS institutional_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_name TEXT NOT NULL,
      role_title TEXT NOT NULL DEFAULT '',
      period TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Article',
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      published_date TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS social_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS advertisements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_url TEXT NOT NULL,
      storage_path TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed admin password if not present
  const existingAuth = db.prepare("SELECT id FROM admin_auth WHERE id = 1").get();
  if (!existingAuth) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || "0634";
    const hashed = hashPassword(initialPassword);
    db.prepare(
      "INSERT INTO admin_auth (id, password_hash, password_version) VALUES (1, ?, 1)"
    ).run(hashed);
  }

  // Seed site_profile with ONLY user-provided details
  const existingProfile = db.prepare("SELECT id FROM site_profile WHERE id = 1").get();
  if (!existingProfile) {
    db.prepare(
      `INSERT INTO site_profile (
        id, full_name_en, full_name_ml, designation_en, designation_ml, short_intro, official_photo_url
      ) VALUES (1, ?, ?, ?, ?, ?, ?)`
    ).run(
      "MUHAMMAD SA‘ADI VALANCHERY",
      "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
      "Islamic Scholar & Religious Educator",
      "വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ",
      "",
      ""
    );
  }

  // Seed empty biography row
  const existingBio = db.prepare("SELECT id FROM biography WHERE id = 1").get();
  if (!existingBio) {
    db.prepare("INSERT INTO biography (id, full_name) VALUES (1, ?)").run(
      "MUHAMMAD SA‘ADI VALANCHERY (മുഹമ്മദ് സഅദി വളാഞ്ചേരി)"
    );
  }

  // Seed empty college_info row
  const existingCollege = db.prepare("SELECT id FROM college_info WHERE id = 1").get();
  if (!existingCollege) {
    db.prepare("INSERT INTO college_info (id, college_name) VALUES (1, ?)").run(
      "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)"
    );
  }

  // Safely migrate existing SQLite college_info if created earlier
  for (const col of ["contact_name", "contact_role", "contact_phone"]) {
    try {
      db.exec(`ALTER TABLE college_info ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
    } catch {
      // Column already exists
    }
  }

  // Seed empty dars_info row
  const existingDars = db.prepare("SELECT id FROM dars_info WHERE id = 1").get();
  if (!existingDars) {
    db.prepare("INSERT INTO dars_info (id) VALUES (1)").run();
  }

  for (const col of [
    "banner_url",
    "dars_name",
    "location",
    "admission_status",
    "features_text",
    "organization_name",
  ]) {
    try {
      db.exec(`ALTER TABLE dars_info ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
    } catch {
      // Column already exists
    }
  }
}

export function getDb(): DatabaseSyncType {
  if (!dbInstance) {
    ensureDirectories();
    const { DatabaseSync } = eval("require")("node:sqlite") as {
      DatabaseSync: new (location: string) => DatabaseSyncType;
    };
    dbInstance = new DatabaseSync(DB_PATH);
    initSchema(dbInstance);
  }
  return dbInstance;
}
