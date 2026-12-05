import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";
import { getDb } from "./db";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;

  const db = getDb();
  const row = db
    .prepare("SELECT password_version FROM admin_auth WHERE id = 1")
    .get() as { password_version: number } | undefined;

  if (!row) return false;
  const payload = verifySessionToken(token, row.password_version);
  return payload !== null;
}

export async function requireAdmin(): Promise<boolean> {
  return isAdminAuthenticated();
}
