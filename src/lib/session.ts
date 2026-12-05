import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";
import { getAdminAuth } from "./store";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;

  const row = await getAdminAuth();
  if (!row) return false;
  const payload = verifySessionToken(token, row.password_version);
  return payload !== null;
}

export async function requireAdmin(): Promise<boolean> {
  return isAdminAuthenticated();
}
