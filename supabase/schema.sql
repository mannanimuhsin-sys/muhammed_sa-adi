-- Run this SQL once in Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS admin_auth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  password_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  full_name_en TEXT NOT NULL DEFAULT '',
  full_name_ml TEXT NOT NULL DEFAULT '',
  designation_en TEXT NOT NULL DEFAULT '',
  designation_ml TEXT NOT NULL DEFAULT '',
  short_intro TEXT NOT NULL DEFAULT '',
  official_photo_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_albums (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_photos (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  album_id BIGINT REFERENCES gallery_albums(id) ON DELETE SET NULL,
  image_url TEXT NOT NULL,
  allow_download INTEGER NOT NULL DEFAULT 1,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS videos (
  id BIGSERIAL PRIMARY KEY,
  section TEXT NOT NULL CHECK (section IN ('class', 'dars', 'college')),
  title TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  video_date TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE college_info ADD COLUMN IF NOT EXISTS contact_name TEXT NOT NULL DEFAULT '';
ALTER TABLE college_info ADD COLUMN IF NOT EXISTS contact_role TEXT NOT NULL DEFAULT '';
ALTER TABLE college_info ADD COLUMN IF NOT EXISTS contact_phone TEXT NOT NULL DEFAULT '';
ALTER TABLE dars_info ADD COLUMN IF NOT EXISTS banner_url TEXT NOT NULL DEFAULT '';
ALTER TABLE dars_info ADD COLUMN IF NOT EXISTS dars_name TEXT NOT NULL DEFAULT '';
ALTER TABLE dars_info ADD COLUMN IF NOT EXISTS location TEXT NOT NULL DEFAULT '';
ALTER TABLE dars_info ADD COLUMN IF NOT EXISTS admission_status TEXT NOT NULL DEFAULT '';
ALTER TABLE dars_info ADD COLUMN IF NOT EXISTS features_text TEXT NOT NULL DEFAULT '';
ALTER TABLE dars_info ADD COLUMN IF NOT EXISTS organization_name TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS college_photos (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS institutional_info (
  id BIGSERIAL PRIMARY KEY,
  organization_name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS articles (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Article',
  summary TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  published_date TEXT NOT NULL DEFAULT '',
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_links (
  id BIGSERIAL PRIMARY KEY,
  platform TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS advertisements (
  id BIGSERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed initial rows
INSERT INTO site_profile (id, full_name_en, full_name_ml, designation_en, designation_ml)
VALUES (
  1,
  'MUHAMMAD SA‘ADI VALANCHERY',
  'മുഹമ്മദ് സഅദി വളാഞ്ചേരി',
  'Islamic Scholar & Religious Educator',
  'വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO biography (id, full_name)
VALUES (1, 'MUHAMMAD SA‘ADI VALANCHERY (മുഹമ്മദ് സഅദി വളാഞ്ചേരി)')
ON CONFLICT (id) DO NOTHING;

INSERT INTO college_info (id, college_name)
VALUES (1, 'Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)')
ON CONFLICT (id) DO NOTHING;

INSERT INTO dars_info (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- Create public Storage bucket for photographs
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true)
ON CONFLICT (id) DO NOTHING;
