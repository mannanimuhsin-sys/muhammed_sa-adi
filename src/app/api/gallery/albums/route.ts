import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { requireAdmin } from "@/lib/session";
import { createAlbum, deleteAlbum, listAlbums } from "@/lib/store";

export async function GET() {
  const albums = await listAlbums();
  return NextResponse.json({ albums });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      description?: string;
    };

    const title = (body.title ?? "").trim();
    const category = (body.category ?? "").trim();
    const description = (body.description ?? "").trim();

    if (!title || !category) {
      return NextResponse.json(
        { error: "Album title and category are required." },
        { status: 400 }
      );
    }

    const album = await createAlbum(title, category, description);
    invalidatePublicCache([CACHE_TAGS.gallery], ["/gallery"]);
    return NextResponse.json({ ok: true, album });
  } catch {
    return NextResponse.json(
      { error: "Failed to create album." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Album ID is required." }, { status: 400 });
  }

  await deleteAlbum(id);
  invalidatePublicCache([CACHE_TAGS.gallery], ["/gallery"]);
  return NextResponse.json({ ok: true });
}
