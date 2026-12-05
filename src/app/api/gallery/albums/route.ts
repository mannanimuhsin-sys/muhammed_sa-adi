import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function GET() {
  const db = getDb();
  const albums = db
    .prepare("SELECT * FROM gallery_albums ORDER BY created_at DESC, id DESC")
    .all();
  return NextResponse.json({ albums });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      description?: string;
    };

    const title = (body.title ?? "").trim();
    const category = (body.category ?? "").trim();
    const description = (body.description ?? "").trim();

    if (!title || !category) {
      return NextResponse.json(
        { error: "Album title and category are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const res = db
      .prepare(
        "INSERT INTO gallery_albums (title, category, description) VALUES (?, ?, ?)"
      )
      .run(title, category, description);

    const album = db
      .prepare("SELECT * FROM gallery_albums WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    return NextResponse.json({ ok: true, album });
  } catch {
    return NextResponse.json(
      { error: "Failed to create album." },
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
    return NextResponse.json({ error: "Album ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM gallery_albums WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
