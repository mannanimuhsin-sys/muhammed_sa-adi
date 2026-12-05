import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import { extractYouTubeId, getDefaultYouTubeThumbnail } from "@/lib/youtube";

const VALID_SECTIONS = new Set(["class", "dars", "college"]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const section = url.searchParams.get("section");
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const db = getDb();
  if (section && VALID_SECTIONS.has(section)) {
    const sql = isAdmin
      ? "SELECT * FROM videos WHERE section = ? ORDER BY created_at DESC, id DESC"
      : "SELECT * FROM videos WHERE section = ? AND is_published = 1 ORDER BY created_at DESC, id DESC";
    const videos = db.prepare(sql).all(section);
    return NextResponse.json({ videos });
  }

  const sql = isAdmin
    ? "SELECT * FROM videos ORDER BY created_at DESC, id DESC"
    : "SELECT * FROM videos WHERE is_published = 1 ORDER BY created_at DESC, id DESC";
  const videos = db.prepare(sql).all();
  return NextResponse.json({ videos });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      section?: string;
      title?: string;
      youtube_url?: string;
      description?: string;
      category?: string;
      thumbnail_url?: string;
      video_date?: string;
      is_published?: boolean;
    };

    const section = (body.section ?? "").trim();
    const title = (body.title ?? "").trim();
    const youtubeUrl = (body.youtube_url ?? "").trim();

    if (!VALID_SECTIONS.has(section)) {
      return NextResponse.json({ error: "Invalid video section." }, { status: 400 });
    }
    if (!title || !youtubeUrl) {
      return NextResponse.json(
        { error: "Title and YouTube URL are required." },
        { status: 400 }
      );
    }

    const youtubeId = extractYouTubeId(youtubeUrl);
    if (!youtubeId) {
      return NextResponse.json(
        { error: "Invalid YouTube URL. Please paste a valid watch, youtu.be, embed, or shorts link." },
        { status: 400 }
      );
    }

    const customThumb = (body.thumbnail_url ?? "").trim();
    const thumbnailUrl = customThumb || getDefaultYouTubeThumbnail(youtubeId);

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO videos (
          section, title, youtube_url, youtube_id, description, category, thumbnail_url, video_date, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        section,
        title,
        youtubeUrl,
        youtubeId,
        (body.description ?? "").trim(),
        (body.category ?? "General").trim() || "General",
        thumbnailUrl,
        (body.video_date ?? "").trim(),
        body.is_published === false ? 0 : 1
      );

    const video = db
      .prepare("SELECT * FROM videos WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    return NextResponse.json({ ok: true, video });
  } catch {
    return NextResponse.json(
      { error: "Failed to save video." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: number;
      title?: string;
      youtube_url?: string;
      description?: string;
      category?: string;
      thumbnail_url?: string;
      video_date?: string;
      is_published?: boolean;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Video ID is required." }, { status: 400 });
    }

    const title = (body.title ?? "").trim();
    const youtubeUrl = (body.youtube_url ?? "").trim();
    const youtubeId = extractYouTubeId(youtubeUrl);

    if (!title || !youtubeId) {
      return NextResponse.json(
        { error: "Valid title and YouTube URL are required." },
        { status: 400 }
      );
    }

    const customThumb = (body.thumbnail_url ?? "").trim();
    const thumbnailUrl = customThumb || getDefaultYouTubeThumbnail(youtubeId);

    const db = getDb();
    db.prepare(
      `UPDATE videos SET
        title = ?,
        youtube_url = ?,
        youtube_id = ?,
        description = ?,
        category = ?,
        thumbnail_url = ?,
        video_date = ?,
        is_published = ?,
        updated_at = datetime('now')
      WHERE id = ?`
    ).run(
      title,
      youtubeUrl,
      youtubeId,
      (body.description ?? "").trim(),
      (body.category ?? "General").trim() || "General",
      thumbnailUrl,
      (body.video_date ?? "").trim(),
      body.is_published === false ? 0 : 1,
      id
    );

    const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(id);
    return NextResponse.json({ ok: true, video });
  } catch {
    return NextResponse.json(
      { error: "Failed to update video." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Video ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM videos WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
