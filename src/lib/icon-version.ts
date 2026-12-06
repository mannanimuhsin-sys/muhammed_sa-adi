import crypto from "node:crypto";

export function getProfileIconVersion(officialPhotoUrl?: string): string {
  const url = (officialPhotoUrl ?? "").trim();
  if (!url) return "default";
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 10);
}
