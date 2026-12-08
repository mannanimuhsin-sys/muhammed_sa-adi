import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { requireAdmin } from "@/lib/session";
import { getSiteProfile, saveSiteProfile } from "@/lib/store";

export async function GET() {
  const profile = await getSiteProfile();
  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const profile = await saveSiteProfile({
      full_name_en: body.full_name_en ?? "",
      full_name_ml: body.full_name_ml ?? "",
      designation_en: body.designation_en ?? "",
      designation_ml: body.designation_ml ?? "",
      short_intro: body.short_intro ?? "",
      official_photo_url: body.official_photo_url ?? "",
    });
    invalidatePublicCache([CACHE_TAGS.profile], ["/", "/manifest.webmanifest"]);
    revalidatePath("/manifest.webmanifest");
    return NextResponse.json({ ok: true, profile });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
