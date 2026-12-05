import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const db = getDb();
  const institutions = db
    .prepare(
      isAdmin
        ? "SELECT * FROM institutional_info ORDER BY id DESC"
        : "SELECT * FROM institutional_info WHERE is_published = 1 ORDER BY id DESC"
    )
    .all();

  return NextResponse.json({ institutions });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      organization_name?: string;
      role_title?: string;
      period?: string;
      description?: string;
      is_published?: boolean;
    };

    const name = (body.organization_name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Organization name is required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const res = db
      .prepare(
        "INSERT INTO institutional_info (organization_name, role_title, period, description, is_published) VALUES (?, ?, ?, ?, ?)"
      )
      .run(
        name,
        (body.role_title ?? "").trim(),
        (body.period ?? "").trim(),
        (body.description ?? "").trim(),
        body.is_published === false ? 0 : 1
      );

    const item = db
      .prepare("SELECT * FROM institutional_info WHERE id = ?")
      .get(Number(res.lastInsertRowid));
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { error: "Failed to save institutional information." },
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
      organization_name?: string;
      role_title?: string;
      period?: string;
      description?: string;
      is_published?: boolean;
    };
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "ID is required." }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE institutional_info SET
        organization_name = ?,
        role_title = ?,
        period = ?,
        description = ?,
        is_published = ?
      WHERE id = ?`
    ).run(
      (body.organization_name ?? "").trim(),
      (body.role_title ?? "").trim(),
      (body.period ?? "").trim(),
      (body.description ?? "").trim(),
      body.is_published === false ? 0 : 1,
      id
    );

    const item = db
      .prepare("SELECT * FROM institutional_info WHERE id = ?")
      .get(id);
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { error: "Failed to update institutional information." },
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
    return NextResponse.json({ error: "ID is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM institutional_info WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
