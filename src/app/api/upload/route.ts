import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getDb, UPLOADS_DIR } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { getSupabaseAdmin, hasSupabase, STORAGE_BUCKET } from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const mime = file.type.toLowerCase();
    const ext = ALLOWED_TYPES[mime];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported image format. Please upload JPG, PNG, WebP, or GIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File size exceeds 15 MB limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;

    if (hasSupabase()) {
      const sb = getSupabaseAdmin();
      // Ensure bucket exists (safe no-op if it already exists)
      await sb.storage.createBucket(STORAGE_BUCKET, { public: true }).catch(() => {});

      const { error } = await sb.storage
        .from(STORAGE_BUCKET)
        .upload(filename, buffer, {
          contentType: mime,
          upsert: false,
        });

      if (error) {
        return NextResponse.json(
          { error: `Storage upload failed: ${error.message}` },
          { status: 500 }
        );
      }

      const { data: pub } = sb.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filename);

      return NextResponse.json({
        ok: true,
        url: pub.publicUrl,
        filename,
      });
    }

    // Local SQLite / filesystem fallback
    getDb();
    const targetPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(targetPath, buffer);

    return NextResponse.json({
      ok: true,
      url: `/api/uploads/${filename}`,
      filename,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
