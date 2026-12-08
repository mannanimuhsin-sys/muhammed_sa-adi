import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { requireAdmin } from "@/lib/session";
import { getDarsInfo, saveDarsInfo } from "@/lib/store";

export async function GET() {
  const info = await getDarsInfo();
  return NextResponse.json({ info });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const info = await saveDarsInfo(body);
    invalidatePublicCache([CACHE_TAGS.dars], ["/dars"]);
    return NextResponse.json({ ok: true, info });
  } catch {
    return NextResponse.json(
      { error: "Failed to save Dars logo and contact details." },
      { status: 500 }
    );
  }
}
