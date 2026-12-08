import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { requireAdmin } from "@/lib/session";
import { getBiography, saveBiography } from "@/lib/store";

export async function GET() {
  const biography = await getBiography();
  return NextResponse.json({ biography });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const biography = await saveBiography(body);
    invalidatePublicCache([CACHE_TAGS.biography], ["/biography"]);
    return NextResponse.json({ ok: true, biography });
  } catch {
    return NextResponse.json(
      { error: "Failed to update biography." },
      { status: 500 }
    );
  }
}
