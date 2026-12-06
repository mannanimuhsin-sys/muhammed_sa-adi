import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { UPLOADS_DIR } from "@/lib/db";
import { getSiteProfile } from "@/lib/store";

type SharpFactory = (input?: Buffer | Record<string, unknown>) => {
  rotate: () => ReturnType<SharpFactory>;
  resize: (
    w: number,
    h: number,
    opts: { fit: string; position: string }
  ) => ReturnType<SharpFactory>;
  flatten: (opts: { background: string }) => ReturnType<SharpFactory>;
  png: (opts?: { quality?: number }) => { toBuffer: () => Promise<Buffer> };
};

function getSharp(): SharpFactory {
  return eval("require")("sharp") as SharpFactory;
}

export const dynamic = "force-dynamic";

const ALLOWED_SIZES = new Set([64, 120, 152, 167, 180, 192, 512]);

function parseSize(raw: string | null): number {
  const n = Number(raw);
  if (ALLOWED_SIZES.has(n)) return n;
  return 192;
}

async function loadProfileImageBuffer(
  photoUrl: string
): Promise<Buffer | null> {
  const trimmed = photoUrl.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith("/api/uploads/")) {
      const filename = path.basename(trimmed.split("?")[0]);
      const localPath = path.join(UPLOADS_DIR, filename);
      if (fs.existsSync(localPath)) {
        return fs.readFileSync(localPath);
      }
      return null;
    }

    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const res = await fetch(trimmed, { cache: "no-store" });
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return Buffer.from(arr);
    }
  } catch {
    return null;
  }

  return null;
}

async function generateFallbackIcon(size: number): Promise<Buffer> {
  const fontSize = Math.round(size * 0.36);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0759C5"/>
          <stop offset="100%" stop-color="#2563EB"/>
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#bg)"/>
      <text
        x="50%"
        y="53%"
        dominant-baseline="middle"
        text-anchor="middle"
        fill="#FFFFFF"
        font-family="Arial, Helvetica, sans-serif"
        font-weight="800"
        font-size="${fontSize}"
      >MS</text>
    </svg>
  `;
  return getSharp()(Buffer.from(svg)).png().toBuffer();
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const size = parseSize(url.searchParams.get("size"));
  const versionParam = url.searchParams.get("v");

  const profile = await getSiteProfile();
  const sourceBuffer = await loadProfileImageBuffer(
    profile.official_photo_url || ""
  );

  let pngBuffer: Buffer;
  if (sourceBuffer) {
    try {
      pngBuffer = await getSharp()(sourceBuffer)
        .rotate()
        .resize(size, size, { fit: "cover", position: "centre" })
        .flatten({ background: "#ffffff" })
        .png({ quality: 92 })
        .toBuffer();
    } catch {
      pngBuffer = await generateFallbackIcon(size);
    }
  } else {
    pngBuffer = await generateFallbackIcon(size);
  }

  const cacheControl =
    versionParam && versionParam !== "default"
      ? "public, max-age=31536000, immutable"
      : "no-cache, no-store, must-revalidate";

  return new NextResponse(new Uint8Array(pngBuffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
