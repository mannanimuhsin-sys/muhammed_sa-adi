import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const db = getDb();
  const articles = db
    .prepare(
      isAdmin
        ? "SELECT * FROM articles ORDER BY created_at DESC, id DESC"
        : "SELECT * FROM articles WHERE is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all();

  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      summary?: string;
      content?: string;
      published_date?: string;
      is_published?: boolean;
    };

    const title = (body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO articles (title, category, summary, content, published_date, is_published)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        (body.category ?? "Article").trim() || "Article",
        (body.summary ?? "").trim(),
        (body.content ?? "").trim(),
        (body.published_date ?? "").trim(),
        body.is_published === false ? 0 : 1
      );

    const article = db
      .prepare("SELECT * FROM articles WHERE id = ?")
      .get(Number(res.lastInsertRowid));
    return NextResponse.json({ ok: true, article });
  } catch {
    return NextResponse.json(
      { error: "Failed to save article." },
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
      category?: string;
      summary?: string;
      content?: string;
      published_date?: string;
      is_published?: boolean;
    };
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Article ID is required." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE articles SET
        title = ?,
        category = ?,
        summary = ?,
        content = ?,
        published_date = ?,
        is_published = ?,
        updated_at = datetime('now')
      WHERE id = ?`
    ).run(
      (body.title ?? "").trim(),
      (body.category ?? "Article").trim() || "Article",
      (body.summary ?? "").trim(),
      (body.content ?? "").trim(),
      (body.published_date ?? "").trim(),
      body.is_published === false ? 0 : 1,
      id
    );

    const article = db.prepare("SELECT * FROM articles WHERE id = ?").get(id);
    return NextResponse.json({ ok: true, article });
  } catch {
    return NextResponse.json(
      { error: "Failed to update article." },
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
    return NextResponse.json({ error: "Article ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM articles WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
