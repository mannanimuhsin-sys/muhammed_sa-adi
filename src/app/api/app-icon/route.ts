import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const STATIC_ICON_MAP: Record<number, string> = {
  64: "icon-64.png",
  120: "apple-touch-icon-120.png",
  152: "apple-touch-icon-152.png",
  167: "apple-touch-icon-180.png",
  180: "apple-touch-icon-180.png",
  192: "icon-192.png",
  512: "icon-512.png",
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawSize = Number(url.searchParams.get("size"));
  const filename = STATIC_ICON_MAP[rawSize] ?? "icon-192.png";
  const filePath = path.join(process.cwd(), "public", "icons", filename);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Icon not found" }, { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
