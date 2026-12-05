import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function GET() {
  const db = getDb();
  const profile = db.prepare("SELECT * FROM site_profile WHERE id = 1").get();
  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const db = getDb();
    db.prepare(
      `UPDATE site_profile SET
        full_name_en = ?,
        full_name_ml = ?,
        designation_en = ?,
        designation_ml = ?,
        short_intro = ?,
        official_photo_url = ?,
        updated_at = datetime('now')
      WHERE id = 1`
    ).run(
      (body.full_name_en ?? "").trim(),
      (body.full_name_ml ?? "").trim(),
      (body.designation_en ?? "").trim(),
      (body.designation_ml ?? "").trim(),
      (body.short_intro ?? "").trim(),
      (body.official_photo_url ?? "").trim()
    );

    const profile = db.prepare("SELECT * FROM site_profile WHERE id = 1").get();
    return NextResponse.json({ ok: true, profile });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
