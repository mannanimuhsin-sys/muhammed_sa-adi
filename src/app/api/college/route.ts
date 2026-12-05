import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const db = getDb();
  const info = db.prepare("SELECT * FROM college_info WHERE id = 1").get();
  const photos = db
    .prepare(
      isAdmin
        ? "SELECT * FROM college_photos ORDER BY created_at DESC, id DESC"
        : "SELECT * FROM college_photos WHERE is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all();

  return NextResponse.json({ info, photos });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const db = getDb();
    db.prepare(
      `UPDATE college_info SET
        college_name = ?,
        location = ?,
        introduction = ?,
        history = ?,
        objectives = ?,
        educational_activities = ?,
        academic_programmes = ?,
        contact_info = ?,
        updated_at = datetime('now')
      WHERE id = 1`
    ).run(
      (body.college_name ?? "").trim(),
      (body.location ?? "").trim(),
      (body.introduction ?? "").trim(),
      (body.history ?? "").trim(),
      (body.objectives ?? "").trim(),
      (body.educational_activities ?? "").trim(),
      (body.academic_programmes ?? "").trim(),
      (body.contact_info ?? "").trim()
    );

    const info = db.prepare("SELECT * FROM college_info WHERE id = 1").get();
    return NextResponse.json({ ok: true, info });
  } catch {
    return NextResponse.json(
      { error: "Failed to update Hifzul Quran College information." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      image_url?: string;
      is_published?: boolean;
    };

    const title = (body.title ?? "").trim();
    const imageUrl = (body.image_url ?? "").trim();
    if (!title || !imageUrl) {
      return NextResponse.json(
        { error: "Photo title and image are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const res = db
      .prepare(
        "INSERT INTO college_photos (title, description, image_url, is_published) VALUES (?, ?, ?, ?)"
      )
      .run(
        title,
        (body.description ?? "").trim(),
        imageUrl,
        body.is_published === false ? 0 : 1
      );

    const photo = db
      .prepare("SELECT * FROM college_photos WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    return NextResponse.json({ ok: true, photo });
  } catch {
    return NextResponse.json(
      { error: "Failed to add college photo." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const photoId = Number(url.searchParams.get("photoId"));
  if (!photoId) {
    return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM college_photos WHERE id = ?").run(photoId);
  return NextResponse.json({ ok: true });
}
