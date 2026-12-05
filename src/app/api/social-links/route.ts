import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const db = getDb();
  const links = db
    .prepare(
      isAdmin
        ? "SELECT * FROM social_links ORDER BY sort_order ASC, id ASC"
        : "SELECT * FROM social_links WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    )
    .all();

  return NextResponse.json({ links });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      platform?: string;
      label?: string;
      url?: string;
      is_published?: boolean;
      sort_order?: number;
    };

    const platform = (body.platform ?? "").trim();
    const linkUrl = (body.url ?? "").trim();
    if (!platform || !linkUrl) {
      return NextResponse.json(
        { error: "Platform and URL are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const res = db
      .prepare(
        "INSERT INTO social_links (platform, label, url, is_published, sort_order) VALUES (?, ?, ?, ?, ?)"
      )
      .run(
        platform,
        (body.label ?? "").trim() || platform,
        linkUrl,
        body.is_published === false ? 0 : 1,
        Number(body.sort_order ?? 0)
      );

    const link = db
      .prepare("SELECT * FROM social_links WHERE id = ?")
      .get(Number(res.lastInsertRowid));
    return NextResponse.json({ ok: true, link });
  } catch {
    return NextResponse.json(
      { error: "Failed to save social link." },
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
      platform?: string;
      label?: string;
      url?: string;
      is_published?: boolean;
      sort_order?: number;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Link ID is required." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE social_links SET
        platform = ?,
        label = ?,
        url = ?,
        is_published = ?,
        sort_order = ?
      WHERE id = ?`
    ).run(
      (body.platform ?? "").trim(),
      (body.label ?? "").trim(),
      (body.url ?? "").trim(),
      body.is_published === false ? 0 : 1,
      Number(body.sort_order ?? 0),
      id
    );

    const link = db.prepare("SELECT * FROM social_links WHERE id = ?").get(id);
    return NextResponse.json({ ok: true, link });
  } catch {
    return NextResponse.json(
      { error: "Failed to update social link." },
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
    return NextResponse.json({ error: "Link ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM social_links WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
