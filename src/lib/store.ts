import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./auth";
import { getDb, UPLOADS_DIR } from "./db";
import { getSupabaseAdmin, hasSupabase, STORAGE_BUCKET } from "./supabase";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */
export interface AdminAuthRow {
  id: number;
  password_hash: string;
  password_version: number;
}

export interface SiteProfileRow {
  id?: number;
  full_name_en: string;
  full_name_ml: string;
  designation_en: string;
  designation_ml: string;
  short_intro: string;
  official_photo_url: string;
}

export interface BiographyRow {
  id?: number;
  full_name: string;
  date_of_birth: string;
  birthplace: string;
  native_place: string;
  family_background: string;
  general_education: string;
  islamic_education: string;
  teachers_mentors: string;
  qualifications: string;
  teaching_career: string;
  religious_activities: string;
  organizational_responsibilities: string;
  achievements: string;
  additional_notes: string;
}

export interface AlbumRow {
  id: number;
  title: string;
  category: string;
  description: string;
  created_at?: string;
}

export interface PhotoRow {
  id: number;
  title: string;
  description: string;
  category: string;
  album_id: number | null;
  album_title: string | null;
  image_url: string;
  allow_download: number;
  is_published: number;
  created_at?: string;
}

export interface VideoRow {
  id: number;
  section: "class" | "dars" | "college";
  title: string;
  youtube_url: string;
  youtube_id: string;
  description: string;
  category: string;
  thumbnail_url: string;
  video_date: string;
  is_published: number;
  created_at?: string;
}

export interface CollegeInfoRow {
  id?: number;
  college_name: string;
  location: string;
  introduction: string;
  history: string;
  objectives: string;
  educational_activities: string;
  academic_programmes: string;
  contact_info: string;
  contact_name: string;
  contact_role: string;
  contact_phone: string;
}

export interface DarsInfoRow {
  id?: number;
  logo_url: string;
  banner_url: string;
  dars_name: string;
  location: string;
  admission_status: string;
  features_text: string;
  organization_name: string;
  contact_name: string;
  contact_role: string;
  contact_phone: string;
}

export interface CollegePhotoRow {
  id: number;
  title: string;
  description: string;
  image_url: string;
  is_published: number;
  created_at?: string;
}

export interface InstitutionRow {
  id: number;
  organization_name: string;
  role_title: string;
  period: string;
  description: string;
  is_published: number;
}

export interface ArticleRow {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  published_date: string;
  is_published: number;
}

export interface SocialLinkRow {
  id: number;
  platform: string;
  label: string;
  url: string;
  is_published: number;
  sort_order: number;
}

export interface AdvertisementRow {
  id: number;
  image_url: string;
  storage_path: string;
  title: string;
  is_active: number;
  sort_order: number;
  created_at?: string;
}

/* -------------------------------------------------------------------------- */
/* Auth                                                                       */
/* -------------------------------------------------------------------------- */
export async function getAdminAuth(): Promise<AdminAuthRow | null> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("admin_auth")
      .select("id, password_hash, password_version")
      .eq("id", 1)
      .maybeSingle();

    if (error) return null;
    if (data) return data as AdminAuthRow;

    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || "0634";
    const hashed = hashPassword(initialPassword);
    const { data: inserted } = await sb
      .from("admin_auth")
      .insert({ id: 1, password_hash: hashed, password_version: 1 })
      .select("id, password_hash, password_version")
      .single();
    return (inserted as AdminAuthRow) || null;
  }

  const db = getDb();
  const row = db
    .prepare("SELECT id, password_hash, password_version FROM admin_auth WHERE id = 1")
    .get();
  return row ? ({ ...row } as unknown as AdminAuthRow) : null;
}

export async function updateAdminPassword(
  nextHash: string,
  nextVersion: number
): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb
      .from("admin_auth")
      .update({
        password_hash: nextHash,
        password_version: nextVersion,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    return;
  }

  const db = getDb();
  db.prepare(
    "UPDATE admin_auth SET password_hash = ?, password_version = ?, updated_at = datetime('now') WHERE id = 1"
  ).run(nextHash, nextVersion);
}

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */
const DEFAULT_PROFILE: SiteProfileRow = {
  full_name_en: "MUHAMMAD SA‘ADI VALANCHERY",
  full_name_ml: "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
  designation_en: "Islamic Scholar & Religious Educator",
  designation_ml: "വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ",
  short_intro: "",
  official_photo_url: "",
};

export async function getSiteProfile(): Promise<SiteProfileRow> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from("site_profile")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (!error && data) return data as SiteProfileRow;
      if (!error && !data) {
        await sb.from("site_profile").upsert({ id: 1, ...DEFAULT_PROFILE });
      }
    } catch {
      // Fall back safely on transient DB error
    }
    return DEFAULT_PROFILE;
  }

  const db = getDb();
  const row = db.prepare("SELECT * FROM site_profile WHERE id = 1").get();
  return row ? ({ ...row } as unknown as SiteProfileRow) : DEFAULT_PROFILE;
}

export async function saveSiteProfile(
  input: SiteProfileRow
): Promise<SiteProfileRow> {
  const payload = {
    full_name_en: (input.full_name_en ?? "").trim(),
    full_name_ml: (input.full_name_ml ?? "").trim(),
    designation_en: (input.designation_en ?? "").trim(),
    designation_ml: (input.designation_ml ?? "").trim(),
    short_intro: (input.short_intro ?? "").trim(),
    official_photo_url: (input.official_photo_url ?? "").trim(),
  };

  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("site_profile")
      .upsert({ id: 1, ...payload, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as SiteProfileRow;
  }

  const db = getDb();
  db.prepare(
    `UPDATE site_profile SET
      full_name_en = ?, full_name_ml = ?, designation_en = ?,
      designation_ml = ?, short_intro = ?, official_photo_url = ?,
      updated_at = datetime('now')
    WHERE id = 1`
  ).run(
    payload.full_name_en,
    payload.full_name_ml,
    payload.designation_en,
    payload.designation_ml,
    payload.short_intro,
    payload.official_photo_url
  );
  return getSiteProfile();
}

/* -------------------------------------------------------------------------- */
/* Biography                                                                  */
/* -------------------------------------------------------------------------- */
const DEFAULT_BIO: BiographyRow = {
  full_name: "MUHAMMAD SA‘ADI VALANCHERY (മുഹമ്മദ് സഅദി വളാഞ്ചേരി)",
  date_of_birth: "",
  birthplace: "",
  native_place: "",
  family_background: "",
  general_education: "",
  islamic_education: "",
  teachers_mentors: "",
  qualifications: "",
  teaching_career: "",
  religious_activities: "",
  organizational_responsibilities: "",
  achievements: "",
  additional_notes: "",
};

export async function getBiography(): Promise<BiographyRow> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from("biography")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (!error && data) return data as BiographyRow;
    } catch {
      // Fall back safely on transient DB error
    }
    return DEFAULT_BIO;
  }

  const db = getDb();
  const row = db.prepare("SELECT * FROM biography WHERE id = 1").get();
  return row ? ({ ...row } as unknown as BiographyRow) : DEFAULT_BIO;
}

export async function saveBiography(
  input: Record<string, string>
): Promise<BiographyRow> {
  const payload = {
    full_name: (input.full_name ?? "").trim(),
    date_of_birth: (input.date_of_birth ?? "").trim(),
    birthplace: (input.birthplace ?? "").trim(),
    native_place: (input.native_place ?? "").trim(),
    family_background: (input.family_background ?? "").trim(),
    general_education: (input.general_education ?? "").trim(),
    islamic_education: (input.islamic_education ?? "").trim(),
    teachers_mentors: (input.teachers_mentors ?? "").trim(),
    qualifications: (input.qualifications ?? "").trim(),
    teaching_career: (input.teaching_career ?? "").trim(),
    religious_activities: (input.religious_activities ?? "").trim(),
    organizational_responsibilities: (
      input.organizational_responsibilities ?? ""
    ).trim(),
    achievements: (input.achievements ?? "").trim(),
    additional_notes: (input.additional_notes ?? "").trim(),
  };

  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("biography")
      .upsert({ id: 1, ...payload, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as BiographyRow;
  }

  const db = getDb();
  db.prepare(
    `UPDATE biography SET
      full_name = ?, date_of_birth = ?, birthplace = ?, native_place = ?,
      family_background = ?, general_education = ?, islamic_education = ?,
      teachers_mentors = ?, qualifications = ?, teaching_career = ?,
      religious_activities = ?, organizational_responsibilities = ?,
      achievements = ?, additional_notes = ?, updated_at = datetime('now')
    WHERE id = 1`
  ).run(
    payload.full_name,
    payload.date_of_birth,
    payload.birthplace,
    payload.native_place,
    payload.family_background,
    payload.general_education,
    payload.islamic_education,
    payload.teachers_mentors,
    payload.qualifications,
    payload.teaching_career,
    payload.religious_activities,
    payload.organizational_responsibilities,
    payload.achievements,
    payload.additional_notes
  );
  return getBiography();
}

/* -------------------------------------------------------------------------- */
/* Gallery Albums & Photos                                                    */
/* -------------------------------------------------------------------------- */
export async function listAlbums(): Promise<AlbumRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from("gallery_albums")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      if (error || !data) return [];
      return data as AlbumRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  return db
    .prepare("SELECT * FROM gallery_albums ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({ ...r })) as unknown as AlbumRow[];
}

export async function createAlbum(
  title: string,
  category: string,
  description: string
): Promise<AlbumRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("gallery_albums")
      .insert({ title, category, description })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as AlbumRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO gallery_albums (title, category, description) VALUES (?, ?, ?)"
    )
    .run(title, category, description);
  const row = db
    .prepare("SELECT * FROM gallery_albums WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as AlbumRow;
}

export async function deleteAlbum(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("gallery_albums").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM gallery_albums WHERE id = ?").run(id);
}

export async function listPhotos(includeUnpublished: boolean): Promise<PhotoRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("gallery_photos")
        .select("*, gallery_albums(title)")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      if (!includeUnpublished) {
        q = q.eq("is_published", 1);
      }
      const { data, error } = await q;
      if (error || !data) return [];
      return (data as Array<Record<string, unknown>>).map((row) => {
        const alb = row.gallery_albums as { title?: string } | null;
        return {
          id: Number(row.id),
          title: String(row.title ?? ""),
          description: String(row.description ?? ""),
          category: String(row.category ?? ""),
          album_id: row.album_id ? Number(row.album_id) : null,
          album_title: alb?.title ?? null,
          image_url: String(row.image_url ?? ""),
          allow_download: Number(row.allow_download ?? 1),
          is_published: Number(row.is_published ?? 1),
          created_at: String(row.created_at ?? ""),
        };
      });
    } catch {
      return [];
    }
  }

  const db = getDb();
  const sql = includeUnpublished
    ? `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       ORDER BY p.created_at DESC, p.id DESC`
    : `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       WHERE p.is_published = 1
       ORDER BY p.created_at DESC, p.id DESC`;
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as PhotoRow[];
}

export async function createPhoto(input: {
  title: string;
  description: string;
  category: string;
  album_id: number | null;
  image_url: string;
  allow_download: number;
  is_published: number;
}): Promise<PhotoRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("gallery_photos")
      .insert(input)
      .select("*, gallery_albums(title)")
      .single();
    if (error) throw new Error(error.message);
    const row = data as Record<string, unknown>;
    const alb = row.gallery_albums as { title?: string } | null;
    return {
      id: Number(row.id),
      title: String(row.title ?? ""),
      description: String(row.description ?? ""),
      category: String(row.category ?? ""),
      album_id: row.album_id ? Number(row.album_id) : null,
      album_title: alb?.title ?? null,
      image_url: String(row.image_url ?? ""),
      allow_download: Number(row.allow_download ?? 1),
      is_published: Number(row.is_published ?? 1),
    };
  }

  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO gallery_photos (
        title, description, category, album_id, image_url, allow_download, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.title,
      input.description,
      input.category,
      input.album_id,
      input.image_url,
      input.allow_download,
      input.is_published
    );
  const row = db
    .prepare(
      `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       WHERE p.id = ?`
    )
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as PhotoRow;
}

export async function updatePhoto(
  id: number,
  input: {
    title: string;
    description: string;
    category: string;
    album_id: number | null;
    allow_download: number;
    is_published: number;
  }
): Promise<PhotoRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("gallery_photos")
      .update(input)
      .eq("id", id)
      .select("*, gallery_albums(title)")
      .single();
    if (error) throw new Error(error.message);
    const row = data as Record<string, unknown>;
    const alb = row.gallery_albums as { title?: string } | null;
    return {
      id: Number(row.id),
      title: String(row.title ?? ""),
      description: String(row.description ?? ""),
      category: String(row.category ?? ""),
      album_id: row.album_id ? Number(row.album_id) : null,
      album_title: alb?.title ?? null,
      image_url: String(row.image_url ?? ""),
      allow_download: Number(row.allow_download ?? 1),
      is_published: Number(row.is_published ?? 1),
    };
  }

  const db = getDb();
  db.prepare(
    `UPDATE gallery_photos SET
      title = ?, description = ?, category = ?, album_id = ?, allow_download = ?, is_published = ?
    WHERE id = ?`
  ).run(
    input.title,
    input.description,
    input.category,
    input.album_id,
    input.allow_download,
    input.is_published,
    id
  );
  const row = db
    .prepare(
      `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       WHERE p.id = ?`
    )
    .get(id);
  return { ...row } as unknown as PhotoRow;
}

export async function deletePhoto(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("gallery_photos").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM gallery_photos WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/* Videos                                                                     */
/* -------------------------------------------------------------------------- */
export async function listVideos(
  section: string | null,
  includeUnpublished: boolean
): Promise<VideoRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("videos")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      if (section) q = q.eq("section", section);
      if (!includeUnpublished) q = q.eq("is_published", 1);
      const { data, error } = await q;
      if (error || !data) return [];
      return data as VideoRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  if (section) {
    const sql = includeUnpublished
      ? "SELECT * FROM videos WHERE section = ? ORDER BY created_at DESC, id DESC"
      : "SELECT * FROM videos WHERE section = ? AND is_published = 1 ORDER BY created_at DESC, id DESC";
    return db
      .prepare(sql)
      .all(section)
      .map((r) => ({ ...r })) as unknown as VideoRow[];
  }
  const sql = includeUnpublished
    ? "SELECT * FROM videos ORDER BY created_at DESC, id DESC"
    : "SELECT * FROM videos WHERE is_published = 1 ORDER BY created_at DESC, id DESC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as VideoRow[];
}

export async function createVideo(input: {
  section: "class" | "dars" | "college";
  title: string;
  youtube_url: string;
  youtube_id: string;
  description: string;
  category: string;
  thumbnail_url: string;
  video_date: string;
  is_published: number;
}): Promise<VideoRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("videos")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as VideoRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO videos (
        section, title, youtube_url, youtube_id, description, category, thumbnail_url, video_date, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.section,
      input.title,
      input.youtube_url,
      input.youtube_id,
      input.description,
      input.category,
      input.thumbnail_url,
      input.video_date,
      input.is_published
    );
  const row = db
    .prepare("SELECT * FROM videos WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as VideoRow;
}

export async function updateVideo(
  id: number,
  input: {
    title: string;
    youtube_url: string;
    youtube_id: string;
    description: string;
    category: string;
    thumbnail_url: string;
    video_date: string;
    is_published: number;
  }
): Promise<VideoRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("videos")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as VideoRow;
  }

  const db = getDb();
  db.prepare(
    `UPDATE videos SET
      title = ?, youtube_url = ?, youtube_id = ?, description = ?, category = ?,
      thumbnail_url = ?, video_date = ?, is_published = ?, updated_at = datetime('now')
    WHERE id = ?`
  ).run(
    input.title,
    input.youtube_url,
    input.youtube_id,
    input.description,
    input.category,
    input.thumbnail_url,
    input.video_date,
    input.is_published,
    id
  );
  const row = db.prepare("SELECT * FROM videos WHERE id = ?").get(id);
  return { ...row } as unknown as VideoRow;
}

export async function deleteVideo(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("videos").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM videos WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/* Hifzul Quran College                                                       */
/* -------------------------------------------------------------------------- */
const DEFAULT_COLLEGE: CollegeInfoRow = {
  college_name: "അൽ നൂർ ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്",
  location: "നെല്ലിക്കുന്ന്, കാസർകോട്",
  introduction: "ശൈഖുനാ ഉസ്താദ് മുഹമ്മദ് സഅദി വളാഞ്ചേരിയുടെ നേതൃത്വത്തിൽ.",
  history: "",
  objectives: "",
  educational_activities: "പ്രഗൽഭരായ ഹാഫിളീങ്ങളുടെ ശിക്ഷണത്തിൽ മൂന്ന് വർഷത്തെ ഹിഫ്‌ള് പഠനം.\nതജ്‌വീദ് പഠനങ്ങൾ.\nഖുർആൻ പാരായണ പരിശീലനത്തിനായി ഡിജിറ്റൽ സംവിധാനങ്ങൾ.\nഹിഫ്‌ള് പഠനം പൂർത്തിയായവർക്ക് ദർസ് പഠനത്തോടൊപ്പം ദൗറ സൗകര്യം.\nഅറബിക്, ഇംഗ്ലീഷ് ഭാഷകളിൽ പരിജ്ഞാനം നൽകുന്നു.\nപ്രസംഗം, കലാ-സാഹിത്യ മേഖലകളിൽ പരിശീലനം.\nവിശാലമായ ലൈബ്രറി, കമ്പ്യൂട്ടർ പഠന സൗകര്യങ്ങൾ.\nഎല്ലാ ക്ലാസുകളിലും സ്കൂൾ വിഷയങ്ങളിൽ പ്രത്യേക പഠന സൗകര്യം.",
  academic_programmes: "",
  contact_info: "{\"email\":\"irshadutwalaba@gmail.com\",\"secondary_phone\":\"9633001713\",\"organization_name\":\"IRSHADU TWALABA SAHITHYA SAMAJAM\"}",
  contact_name: "സയ്യിദ് മുസമ്മിൽ നിസാമി",
  contact_role: "വൈസ് പ്രിൻസിപ്പാൾ",
  contact_phone: "9562689050",
};

export async function getCollegeInfo(): Promise<CollegeInfoRow> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from("college_info")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (!error && data) {
        const row = data as Partial<CollegeInfoRow>;
        return {
          ...DEFAULT_COLLEGE,
          ...row,
          college_name: row.college_name?.trim() ? row.college_name : DEFAULT_COLLEGE.college_name,
          location: row.location?.trim() ? row.location : DEFAULT_COLLEGE.location,
          introduction: row.introduction?.trim() ? row.introduction : DEFAULT_COLLEGE.introduction,
          educational_activities: row.educational_activities?.trim() ? row.educational_activities : DEFAULT_COLLEGE.educational_activities,
          contact_info: row.contact_info?.trim() ? row.contact_info : DEFAULT_COLLEGE.contact_info,
          contact_phone: row.contact_phone?.trim() ? row.contact_phone : DEFAULT_COLLEGE.contact_phone,
        };
      }
    } catch {
      // Fall back safely on transient DB error
    }
    return DEFAULT_COLLEGE;
  }
  const db = getDb();
  const row = db.prepare("SELECT * FROM college_info WHERE id = 1").get();
  if (!row) return DEFAULT_COLLEGE;
  const saved = row as unknown as Partial<CollegeInfoRow>;
  return {
    ...DEFAULT_COLLEGE,
    ...saved,
    college_name: saved.college_name?.trim() ? saved.college_name : DEFAULT_COLLEGE.college_name,
    location: saved.location?.trim() ? saved.location : DEFAULT_COLLEGE.location,
    introduction: saved.introduction?.trim() ? saved.introduction : DEFAULT_COLLEGE.introduction,
    educational_activities: saved.educational_activities?.trim() ? saved.educational_activities : DEFAULT_COLLEGE.educational_activities,
    contact_info: saved.contact_info?.trim() ? saved.contact_info : DEFAULT_COLLEGE.contact_info,
    contact_phone: saved.contact_phone?.trim() ? saved.contact_phone : DEFAULT_COLLEGE.contact_phone,
  };
}

export async function saveCollegeInfo(
  input: Record<string, string>
): Promise<CollegeInfoRow> {
  const payload = {
    college_name: (input.college_name ?? "").trim(),
    location: (input.location ?? "").trim(),
    introduction: (input.introduction ?? "").trim(),
    history: (input.history ?? "").trim(),
    objectives: (input.objectives ?? "").trim(),
    educational_activities: (input.educational_activities ?? "").trim(),
    academic_programmes: (input.academic_programmes ?? "").trim(),
    contact_info: (input.contact_info ?? "").trim(),
    contact_name: (input.contact_name ?? "").trim(),
    contact_role: (input.contact_role ?? "").trim(),
    contact_phone: (input.contact_phone ?? "").trim(),
  };

  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("college_info")
      .upsert({ id: 1, ...payload, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return { ...DEFAULT_COLLEGE, ...(data as Partial<CollegeInfoRow>) };
  }

  const db = getDb();
  db.prepare(
    `UPDATE college_info SET
      college_name = ?, location = ?, introduction = ?, history = ?,
      objectives = ?, educational_activities = ?, academic_programmes = ?,
      contact_info = ?, contact_name = ?, contact_role = ?, contact_phone = ?,
      updated_at = datetime('now')
    WHERE id = 1`
  ).run(
    payload.college_name,
    payload.location,
    payload.introduction,
    payload.history,
    payload.objectives,
    payload.educational_activities,
    payload.academic_programmes,
    payload.contact_info,
    payload.contact_name,
    payload.contact_role,
    payload.contact_phone
  );
  return getCollegeInfo();
}

/* -------------------------------------------------------------------------- */
/* Dars Logo & Contact Info                                                   */
/* -------------------------------------------------------------------------- */
const DEFAULT_DARS_FEATURES = [
  "നഹ്വ്, സ്വർഫ്, ഹദീസ്, തഫ്സീർ, തർകീബ് സെമിനാർ, ഉസൂലുൽ ഫിഖ്ഹ്, വിഷയങ്ങളിൽ ആഴത്തിലുള്ള പഠനം.",
  "ആദർശ ക്ലാസുകളും ചരിത്ര പഠനങ്ങളും.",
  "കർമ്മശാസ്ത്ര പഠനങ്ങളിൽ പ്രത്യേകമായ ഊന്നൽ നൽകുന്നു.",
  "പരമ്പരാഗത രീതിയിൽ ഇബാറത്ത് ഹൽ ചെയ്ത് കൊണ്ടുള്ള അറബിക് ഭാഷാ പഠനം.",
  "എല്ലാ വിദ്യാർത്ഥികൾക്കും പ്രത്യേക സിലബസ് പ്രകാരം ഇംഗ്ലീഷ് കോഴ്സ്.",
  "പാരമ്പര്യ ദർസ് രീതിയിലൂടെ മുതവ്വൽ ബിരുദ കോഴ്സിന് പ്രാപ്തമാക്കുന്നു.",
  "ഹാഫിളുകൾക്ക് ദർസ് പഠനത്തോടൊപ്പം ദൗറക്ക് സൗകര്യം.",
  "അറബിക് ട്രാൻസിലേഷൻ കോച്ചിംഗ് & എഴുത്ത്, പ്രസംഗ മേഖലയിൽ പ്രത്യേക പരിശീലനം.",
  "വിശാലമായ ലൈബ്രറി സൗകര്യം & കമ്പ്യൂട്ടർ പരിശീലനം.",
  "SSLC, +2, Degree, ഇംഗ്ലീഷ് ഭാഷാ പരിശീലനം നൽകുന്നു.",
  "UGC അംഗീകാരമുള്ള യൂണിവേഴ്സിറ്റികളിൽ BA ARABIC, BA ENGLISH.",
].join("\n");

const DEFAULT_DARS: DarsInfoRow = {
  logo_url: "",
  banner_url: "",
  dars_name: "ഇർഷാദ് ത്വലബ ദർസ്",
  location: "നെല്ലിക്കുന്ന്, കാസർഗോഡ്",
  admission_status: "അഡ്മിഷൻ ആരംഭിച്ചു",
  features_text: DEFAULT_DARS_FEATURES,
  organization_name: "IRSHADU TWALABA SAHITYA SAMAJAM",
  contact_name: "",
  contact_role: "",
  contact_phone: "",
};

function mergeDarsDefaults(row?: Partial<DarsInfoRow> | null): DarsInfoRow {
  if (!row) return DEFAULT_DARS;
  return {
    logo_url: row.logo_url || "",
    banner_url: row.banner_url || "",
    dars_name: row.dars_name?.trim() ? row.dars_name : DEFAULT_DARS.dars_name,
    location: row.location?.trim() ? row.location : DEFAULT_DARS.location,
    admission_status: row.admission_status ?? DEFAULT_DARS.admission_status,
    features_text: row.features_text?.trim()
      ? row.features_text
      : DEFAULT_DARS.features_text,
    organization_name: row.organization_name?.trim()
      ? row.organization_name
      : DEFAULT_DARS.organization_name,
    contact_name: row.contact_name || "",
    contact_role: row.contact_role || "",
    contact_phone: row.contact_phone || "",
  };
}

export async function getDarsInfo(): Promise<DarsInfoRow> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from("dars_info")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (!error && data) {
        return mergeDarsDefaults(data as Partial<DarsInfoRow>);
      }
    } catch {
      // Fall back safely on transient DB error
    }
    return DEFAULT_DARS;
  }
  const db = getDb();
  const row = db.prepare("SELECT * FROM dars_info WHERE id = 1").get();
  return mergeDarsDefaults(row as unknown as Partial<DarsInfoRow> | undefined);
}

export async function saveDarsInfo(
  input: Record<string, string>
): Promise<DarsInfoRow> {
  const payload = {
    logo_url: (input.logo_url ?? "").trim(),
    banner_url: (input.banner_url ?? "").trim(),
    dars_name: (input.dars_name ?? "").trim(),
    location: (input.location ?? "").trim(),
    admission_status: (input.admission_status ?? "").trim(),
    features_text: (input.features_text ?? "").trim(),
    organization_name: (input.organization_name ?? "").trim(),
    contact_name: (input.contact_name ?? "").trim(),
    contact_role: (input.contact_role ?? "").trim(),
    contact_phone: (input.contact_phone ?? "").trim(),
  };

  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("dars_info")
      .upsert({ id: 1, ...payload, updated_at: new Date().toISOString() })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mergeDarsDefaults(data as Partial<DarsInfoRow>);
  }

  const db = getDb();
  db.prepare(
    `UPDATE dars_info SET
      logo_url = ?, banner_url = ?, dars_name = ?, location = ?,
      admission_status = ?, features_text = ?, organization_name = ?,
      contact_name = ?, contact_role = ?, contact_phone = ?,
      updated_at = datetime('now')
    WHERE id = 1`
  ).run(
    payload.logo_url,
    payload.banner_url,
    payload.dars_name,
    payload.location,
    payload.admission_status,
    payload.features_text,
    payload.organization_name,
    payload.contact_name,
    payload.contact_role,
    payload.contact_phone
  );
  return getDarsInfo();
}

export async function listCollegePhotos(
  includeUnpublished: boolean
): Promise<CollegePhotoRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("college_photos")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      if (!includeUnpublished) q = q.eq("is_published", 1);
      const { data, error } = await q;
      if (error || !data) return [];
      return data as CollegePhotoRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  const sql = includeUnpublished
    ? "SELECT * FROM college_photos ORDER BY created_at DESC, id DESC"
    : "SELECT * FROM college_photos WHERE is_published = 1 ORDER BY created_at DESC, id DESC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as CollegePhotoRow[];
}

export async function createCollegePhoto(input: {
  title: string;
  description: string;
  image_url: string;
  is_published: number;
}): Promise<CollegePhotoRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("college_photos")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as CollegePhotoRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO college_photos (title, description, image_url, is_published) VALUES (?, ?, ?, ?)"
    )
    .run(input.title, input.description, input.image_url, input.is_published);
  const row = db
    .prepare("SELECT * FROM college_photos WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as CollegePhotoRow;
}

export async function deleteCollegePhoto(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("college_photos").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM college_photos WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/* Institutional Info                                                         */
/* -------------------------------------------------------------------------- */
export async function listInstitutions(
  includeUnpublished: boolean
): Promise<InstitutionRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("institutional_info")
        .select("*")
        .order("id", { ascending: false });
      if (!includeUnpublished) q = q.eq("is_published", 1);
      const { data, error } = await q;
      if (error || !data) return [];
      return data as InstitutionRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  const sql = includeUnpublished
    ? "SELECT * FROM institutional_info ORDER BY id DESC"
    : "SELECT * FROM institutional_info WHERE is_published = 1 ORDER BY id DESC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as InstitutionRow[];
}

export async function createInstitution(input: {
  organization_name: string;
  role_title: string;
  period: string;
  description: string;
  is_published: number;
}): Promise<InstitutionRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("institutional_info")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as InstitutionRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO institutional_info (organization_name, role_title, period, description, is_published) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      input.organization_name,
      input.role_title,
      input.period,
      input.description,
      input.is_published
    );
  const row = db
    .prepare("SELECT * FROM institutional_info WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as InstitutionRow;
}

export async function updateInstitution(
  id: number,
  input: {
    organization_name: string;
    role_title: string;
    period: string;
    description: string;
    is_published: number;
  }
): Promise<InstitutionRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("institutional_info")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as InstitutionRow;
  }

  const db = getDb();
  db.prepare(
    `UPDATE institutional_info SET
      organization_name = ?, role_title = ?, period = ?, description = ?, is_published = ?
    WHERE id = ?`
  ).run(
    input.organization_name,
    input.role_title,
    input.period,
    input.description,
    input.is_published,
    id
  );
  const row = db
    .prepare("SELECT * FROM institutional_info WHERE id = ?")
    .get(id);
  return { ...row } as unknown as InstitutionRow;
}

export async function deleteInstitution(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("institutional_info").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM institutional_info WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/* Articles                                                                   */
/* -------------------------------------------------------------------------- */
export async function listArticles(
  includeUnpublished: boolean
): Promise<ArticleRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("articles")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      if (!includeUnpublished) q = q.eq("is_published", 1);
      const { data, error } = await q;
      if (error || !data) return [];
      return data as ArticleRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  const sql = includeUnpublished
    ? "SELECT * FROM articles ORDER BY created_at DESC, id DESC"
    : "SELECT * FROM articles WHERE is_published = 1 ORDER BY created_at DESC, id DESC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as ArticleRow[];
}

export async function createArticle(input: {
  title: string;
  category: string;
  summary: string;
  content: string;
  published_date: string;
  is_published: number;
}): Promise<ArticleRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("articles")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ArticleRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO articles (title, category, summary, content, published_date, is_published)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.title,
      input.category,
      input.summary,
      input.content,
      input.published_date,
      input.is_published
    );
  const row = db
    .prepare("SELECT * FROM articles WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as ArticleRow;
}

export async function updateArticle(
  id: number,
  input: {
    title: string;
    category: string;
    summary: string;
    content: string;
    published_date: string;
    is_published: number;
  }
): Promise<ArticleRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("articles")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as ArticleRow;
  }

  const db = getDb();
  db.prepare(
    `UPDATE articles SET
      title = ?, category = ?, summary = ?, content = ?, published_date = ?, is_published = ?, updated_at = datetime('now')
    WHERE id = ?`
  ).run(
    input.title,
    input.category,
    input.summary,
    input.content,
    input.published_date,
    input.is_published,
    id
  );
  const row = db.prepare("SELECT * FROM articles WHERE id = ?").get(id);
  return { ...row } as unknown as ArticleRow;
}

export async function deleteArticle(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("articles").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM articles WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/* Social Links                                                               */
/* -------------------------------------------------------------------------- */
export async function listSocialLinks(
  includeUnpublished: boolean
): Promise<SocialLinkRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("social_links")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      if (!includeUnpublished) q = q.eq("is_published", 1);
      const { data, error } = await q;
      if (error || !data) return [];
      return data as SocialLinkRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  const sql = includeUnpublished
    ? "SELECT * FROM social_links ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM social_links WHERE is_published = 1 ORDER BY sort_order ASC, id ASC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as SocialLinkRow[];
}

export async function createSocialLink(input: {
  platform: string;
  label: string;
  url: string;
  is_published: number;
  sort_order: number;
}): Promise<SocialLinkRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("social_links")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as SocialLinkRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO social_links (platform, label, url, is_published, sort_order) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      input.platform,
      input.label,
      input.url,
      input.is_published,
      input.sort_order
    );
  const row = db
    .prepare("SELECT * FROM social_links WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as SocialLinkRow;
}

export async function updateSocialLink(
  id: number,
  input: {
    platform: string;
    label: string;
    url: string;
    is_published: number;
    sort_order: number;
  }
): Promise<SocialLinkRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("social_links")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as SocialLinkRow;
  }

  const db = getDb();
  db.prepare(
    `UPDATE social_links SET platform = ?, label = ?, url = ?, is_published = ?, sort_order = ? WHERE id = ?`
  ).run(
    input.platform,
    input.label,
    input.url,
    input.is_published,
    input.sort_order,
    id
  );
  const row = db.prepare("SELECT * FROM social_links WHERE id = ?").get(id);
  return { ...row } as unknown as SocialLinkRow;
}

export async function deleteSocialLink(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("social_links").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM social_links WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/* Advertisements                                                             */
/* -------------------------------------------------------------------------- */
export async function listAdvertisements(
  includeInactive: boolean
): Promise<AdvertisementRow[]> {
  if (hasSupabase()) {
    try {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("advertisements")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      if (!includeInactive) q = q.eq("is_active", 1);
      const { data, error } = await q;
      if (error || !data) return [];
      return data as AdvertisementRow[];
    } catch {
      return [];
    }
  }

  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM advertisements ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM advertisements WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
  return db
    .prepare(sql)
    .all()
    .map((r) => ({ ...r })) as unknown as AdvertisementRow[];
}

export async function createAdvertisement(input: {
  image_url: string;
  storage_path: string;
  title: string;
  is_active: number;
  sort_order: number;
}): Promise<AdvertisementRow> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("advertisements")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as AdvertisementRow;
  }

  const db = getDb();
  const res = db
    .prepare(
      "INSERT INTO advertisements (image_url, storage_path, title, is_active, sort_order) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      input.image_url,
      input.storage_path,
      input.title,
      input.is_active,
      input.sort_order
    );
  const row = db
    .prepare("SELECT * FROM advertisements WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return { ...row } as unknown as AdvertisementRow;
}

export async function updateAdvertisement(
  id: number,
  input: {
    title?: string;
    is_active?: number;
    sort_order?: number;
  }
): Promise<AdvertisementRow> {
  const updates: Record<string, unknown> = {};
  if (input.title !== undefined) updates.title = input.title;
  if (input.is_active !== undefined) updates.is_active = input.is_active;
  if (input.sort_order !== undefined) updates.sort_order = input.sort_order;

  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("advertisements")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as AdvertisementRow;
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM advertisements WHERE id = ?")
    .get(id) as unknown as AdvertisementRow | undefined;
  if (!existing) throw new Error("Advertisement not found");

  db.prepare(
    "UPDATE advertisements SET title = ?, is_active = ?, sort_order = ? WHERE id = ?"
  ).run(
    input.title !== undefined ? input.title : existing.title,
    input.is_active !== undefined ? input.is_active : existing.is_active,
    input.sort_order !== undefined ? input.sort_order : existing.sort_order,
    id
  );
  const row = db.prepare("SELECT * FROM advertisements WHERE id = ?").get(id);
  return { ...row } as unknown as AdvertisementRow;
}

export async function deleteAdvertisement(id: number): Promise<void> {
  if (hasSupabase()) {
    const sb = getSupabaseAdmin();
    const { data: row } = await sb
      .from("advertisements")
      .select("image_url, storage_path")
      .eq("id", id)
      .maybeSingle();

    const { error } = await sb.from("advertisements").delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (row) {
      const storagePath =
        (row.storage_path as string) ||
        String(row.image_url || "").split(`/${STORAGE_BUCKET}/`)[1] ||
        "";
      if (storagePath) {
        await sb.storage.from(STORAGE_BUCKET).remove([storagePath]).catch(() => {});
      }
    }
    return;
  }

  const db = getDb();
  const row = db
    .prepare("SELECT image_url, storage_path FROM advertisements WHERE id = ?")
    .get(id) as { image_url?: string; storage_path?: string } | undefined;

  db.prepare("DELETE FROM advertisements WHERE id = ?").run(id);

  if (row) {
    const filename =
      row.storage_path ||
      String(row.image_url || "").split("/api/uploads/")[1] ||
      "";
    const safeName = path.basename(filename);
    if (safeName) {
      const target = path.join(UPLOADS_DIR, safeName);
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  }
}
