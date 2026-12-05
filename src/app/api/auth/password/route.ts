import { NextResponse } from "next/server";
import { hashPassword, setAdminSessionCookie, verifyPassword } from "@/lib/auth";
import { requireAdmin } from "@/lib/session";
import { getAdminAuth, updateAdminPassword } from "@/lib/store";

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword.trim() : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 4) {
      return NextResponse.json(
        { error: "New password must be at least 4 characters long." },
        { status: 400 }
      );
    }

    const row = await getAdminAuth();
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const nextVersion = row.password_version + 1;
    const nextHash = hashPassword(newPassword);

    await updateAdminPassword(nextHash, nextVersion);
    await setAdminSessionCookie(nextVersion);

    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  } catch {
    return NextResponse.json(
      { error: "Failed to update password." },
      { status: 500 }
    );
  }
}
