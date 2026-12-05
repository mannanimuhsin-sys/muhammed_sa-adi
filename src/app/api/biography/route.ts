import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export async function GET() {
  const db = getDb();
  const biography = db.prepare("SELECT * FROM biography WHERE id = 1").get();
  return NextResponse.json({ biography });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const db = getDb();
    db.prepare(
      `UPDATE biography SET
        full_name = ?,
        date_of_birth = ?,
        birthplace = ?,
        native_place = ?,
        family_background = ?,
        general_education = ?,
        islamic_education = ?,
        teachers_mentors = ?,
        qualifications = ?,
        teaching_career = ?,
        religious_activities = ?,
        organizational_responsibilities = ?,
        achievements = ?,
        additional_notes = ?,
        updated_at = datetime('now')
      WHERE id = 1`
    ).run(
      (body.full_name ?? "").trim(),
      (body.date_of_birth ?? "").trim(),
      (body.birthplace ?? "").trim(),
      (body.native_place ?? "").trim(),
      (body.family_background ?? "").trim(),
      (body.general_education ?? "").trim(),
      (body.islamic_education ?? "").trim(),
      (body.teachers_mentors ?? "").trim(),
      (body.qualifications ?? "").trim(),
      (body.teaching_career ?? "").trim(),
      (body.religious_activities ?? "").trim(),
      (body.organizational_responsibilities ?? "").trim(),
      (body.achievements ?? "").trim(),
      (body.additional_notes ?? "").trim()
    );

    const biography = db.prepare("SELECT * FROM biography WHERE id = 1").get();
    return NextResponse.json({ ok: true, biography });
  } catch {
    return NextResponse.json(
      { error: "Failed to update biography." },
      { status: 500 }
    );
  }
}
