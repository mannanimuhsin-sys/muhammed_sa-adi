import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import { createPhoto, deletePhoto, listPhotos, updatePhoto } from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;
  const photos = await listPhotos(isAdmin);
  return NextResponse.json({ photos });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      category?: string;
      album_id?: number | null;
      image_url?: string;
      allow_download?: boolean;
      is_published?: boolean;
    };

    const title = (body.title ?? "").trim();
    const category =
      (body.category ?? "Official Portraits").trim() || "Official Portraits";
    const imageUrl = (body.image_url ?? "").trim();

    if (!imageUrl) {
      return NextResponse.json({ error: "Image is required." }, { status: 400 });
    }

    const photo = await createPhoto({
      title,
      description: (body.description ?? "").trim(),
      category,
      album_id: body.album_id ? Number(body.album_id) : null,
      image_url: imageUrl,
      allow_download: body.allow_download === false ? 0 : 1,
      is_published: body.is_published === false ? 0 : 1,
    });

    invalidatePublicCache([CACHE_TAGS.gallery], ["/gallery"]);
    return NextResponse.json({ ok: true, photo });
  } catch {
    return NextResponse.json(
      { error: "Failed to save photograph." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: number;
      title?: string;
      description?: string;
      category?: string;
      album_id?: number | null;
      allow_download?: boolean;
      is_published?: boolean;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
    }

    const photo = await updatePhoto(id, {
      title: (body.title ?? "").trim(),
      description: (body.description ?? "").trim(),
      category:
        (body.category ?? "Official Portraits").trim() || "Official Portraits",
      album_id: body.album_id ? Number(body.album_id) : null,
      allow_download: body.allow_download === false ? 0 : 1,
      is_published: body.is_published === false ? 0 : 1,
    });

    invalidatePublicCache([CACHE_TAGS.gallery], ["/gallery"]);
    return NextResponse.json({ ok: true, photo });
  } catch {
    return NextResponse.json(
      { error: "Failed to update photograph." },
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
    return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
  }

  await deletePhoto(id);
  invalidatePublicCache([CACHE_TAGS.gallery], ["/gallery"]);
  return NextResponse.json({ ok: true });
}
