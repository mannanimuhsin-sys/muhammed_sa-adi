import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import {
  createAdvertisement,
  deleteAdvertisement,
  listAdvertisements,
  updateAdvertisement,
} from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;
  const advertisements = await listAdvertisements(isAdmin);
  return NextResponse.json({ advertisements });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      image_url?: string;
      storage_path?: string;
      title?: string;
      is_active?: boolean;
      sort_order?: number;
    };

    const imageUrl = (body.image_url ?? "").trim();
    if (!imageUrl) {
      return NextResponse.json(
        { error: "Advertisement image is required." },
        { status: 400 }
      );
    }

    const ad = await createAdvertisement({
      image_url: imageUrl,
      storage_path: (body.storage_path ?? "").trim(),
      title: (body.title ?? "").trim(),
      is_active: body.is_active === false ? 0 : 1,
      sort_order: Number(body.sort_order ?? 0),
    });
    invalidatePublicCache([CACHE_TAGS.advertisements], ["/"]);
    return NextResponse.json({ ok: true, advertisement: ad });
  } catch {
    return NextResponse.json(
      { error: "Failed to save advertisement." },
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
      is_active?: boolean;
      sort_order?: number;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json(
        { error: "Advertisement ID is required." },
        { status: 400 }
      );
    }

    const ad = await updateAdvertisement(id, {
      title: body.title !== undefined ? body.title.trim() : undefined,
      is_active:
        body.is_active !== undefined ? (body.is_active ? 1 : 0) : undefined,
      sort_order:
        body.sort_order !== undefined ? Number(body.sort_order) : undefined,
    });
    invalidatePublicCache([CACHE_TAGS.advertisements], ["/"]);
    return NextResponse.json({ ok: true, advertisement: ad });
  } catch {
    return NextResponse.json(
      { error: "Failed to update advertisement." },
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
    return NextResponse.json(
      { error: "Advertisement ID is required." },
      { status: 400 }
    );
  }

  await deleteAdvertisement(id);
  invalidatePublicCache([CACHE_TAGS.advertisements], ["/"]);
  return NextResponse.json({ ok: true });
}
