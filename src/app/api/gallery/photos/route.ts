import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const db = getDb();
  const sql = isAdmin
    ? `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       ORDER BY p.created_at DESC, p.id DESC`
    : `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       WHERE p.is_published = 1
       ORDER BY p.created_at DESC, p.id DESC`;

  const photos = db.prepare(sql).all();
  return NextResponse.json({ photos });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      category?: string;
      album_id?: number | null;
      image_url?: string;
      allow_download?: boolean;
      is_published?: boolean;
    };

    const title = (body.title ?? "").trim();
    const category = (body.category ?? "").trim();
    const imageUrl = (body.image_url ?? "").trim();

    if (!title || !category || !imageUrl) {
      return NextResponse.json(
        { error: "Title, category, and image are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO gallery_photos (
          title, description, category, album_id, image_url, allow_download, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        (body.description ?? "").trim(),
        category,
        body.album_id ? Number(body.album_id) : null,
        imageUrl,
        body.allow_download === false ? 0 : 1,
        body.is_published === false ? 0 : 1
      );

    const photo = db
      .prepare(
        `SELECT p.*, a.title AS album_title
         FROM gallery_photos p
         LEFT JOIN gallery_albums a ON p.album_id = a.id
         WHERE p.id = ?`
      )
      .get(Number(res.lastInsertRowid));

    return NextResponse.json({ ok: true, photo });
  } catch {
    return NextResponse.json(
      { error: "Failed to save photograph." },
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
      description?: string;
      category?: string;
      album_id?: number | null;
      allow_download?: boolean;
      is_published?: boolean;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE gallery_photos SET
        title = ?,
        description = ?,
        category = ?,
        album_id = ?,
        allow_download = ?,
        is_published = ?
      WHERE id = ?`
    ).run(
      (body.title ?? "").trim(),
      (body.description ?? "").trim(),
      (body.category ?? "").trim(),
      body.album_id ? Number(body.album_id) : null,
      body.allow_download === false ? 0 : 1,
      body.is_published === false ? 0 : 1,
      id
    );

    const photo = db
      .prepare(
        `SELECT p.*, a.title AS album_title
         FROM gallery_photos p
         LEFT JOIN gallery_albums a ON p.album_id = a.id
         WHERE p.id = ?`
      )
      .get(id);

    return NextResponse.json({ ok: true, photo });
  } catch {
    return NextResponse.json(
      { error: "Failed to update photograph." },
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
    return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM gallery_photos WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
