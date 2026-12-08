import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import {
  createCollegePhoto,
  deleteCollegePhoto,
  getCollegeInfo,
  listCollegePhotos,
  saveCollegeInfo,
} from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const [info, photos] = await Promise.all([
    getCollegeInfo(),
    listCollegePhotos(isAdmin),
  ]);

  return NextResponse.json({ info, photos });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, string>;
    const info = await saveCollegeInfo(body);
    invalidatePublicCache([CACHE_TAGS.college], ["/hifzul-quran-college"]);
    return NextResponse.json({ ok: true, info });
  } catch {
    return NextResponse.json(
      { error: "Failed to update Hifzul Quran College information." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      image_url?: string;
      is_published?: boolean;
    };

    const title = (body.title ?? "").trim();
    const imageUrl = (body.image_url ?? "").trim();
    if (!title || !imageUrl) {
      return NextResponse.json(
        { error: "Photo title and image are required." },
        { status: 400 }
      );
    }

    const photo = await createCollegePhoto({
      title,
      description: (body.description ?? "").trim(),
      image_url: imageUrl,
      is_published: body.is_published === false ? 0 : 1,
    });
    invalidatePublicCache([CACHE_TAGS.college], ["/hifzul-quran-college"]);
    return NextResponse.json({ ok: true, photo });
  } catch {
    return NextResponse.json(
      { error: "Failed to add college photo." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const photoId = Number(url.searchParams.get("photoId"));
  if (!photoId) {
    return NextResponse.json({ error: "Photo ID is required." }, { status: 400 });
  }

  await deleteCollegePhoto(photoId);
  invalidatePublicCache([CACHE_TAGS.college], ["/hifzul-quran-college"]);
  return NextResponse.json({ ok: true });
}
