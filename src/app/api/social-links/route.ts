import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import {
  createSocialLink,
  deleteSocialLink,
  listSocialLinks,
  updateSocialLink,
} from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;
  const links = await listSocialLinks(isAdmin);
  return NextResponse.json({ links });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      platform?: string;
      label?: string;
      url?: string;
      is_published?: boolean;
      sort_order?: number;
    };

    const platform = (body.platform ?? "").trim();
    const linkUrl = (body.url ?? "").trim();
    if (!platform || !linkUrl) {
      return NextResponse.json(
        { error: "Platform and URL are required." },
        { status: 400 }
      );
    }

    const link = await createSocialLink({
      platform,
      label: (body.label ?? "").trim() || platform,
      url: linkUrl,
      is_published: body.is_published === false ? 0 : 1,
      sort_order: Number(body.sort_order ?? 0),
    });
    invalidatePublicCache([CACHE_TAGS.socialLinks], ["/"]);
    return NextResponse.json({ ok: true, link });
  } catch {
    return NextResponse.json(
      { error: "Failed to save social link." },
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
      platform?: string;
      label?: string;
      url?: string;
      is_published?: boolean;
      sort_order?: number;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Link ID is required." }, { status: 400 });
    }

    const link = await updateSocialLink(id, {
      platform: (body.platform ?? "").trim(),
      label: (body.label ?? "").trim(),
      url: (body.url ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
      sort_order: Number(body.sort_order ?? 0),
    });
    invalidatePublicCache([CACHE_TAGS.socialLinks], ["/"]);
    return NextResponse.json({ ok: true, link });
  } catch {
    return NextResponse.json(
      { error: "Failed to update social link." },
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
    return NextResponse.json({ error: "Link ID is required." }, { status: 400 });
  }

  await deleteSocialLink(id);
  invalidatePublicCache([CACHE_TAGS.socialLinks], ["/"]);
  return NextResponse.json({ ok: true });
}
