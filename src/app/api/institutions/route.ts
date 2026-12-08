import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import {
  createInstitution,
  deleteInstitution,
  listInstitutions,
  updateInstitution,
} from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;
  const institutions = await listInstitutions(isAdmin);
  return NextResponse.json({ institutions });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      organization_name?: string;
      role_title?: string;
      period?: string;
      description?: string;
      is_published?: boolean;
    };

    const name = (body.organization_name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Organization name is required." },
        { status: 400 }
      );
    }

    const item = await createInstitution({
      organization_name: name,
      role_title: (body.role_title ?? "").trim(),
      period: (body.period ?? "").trim(),
      description: (body.description ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
    });
    invalidatePublicCache([CACHE_TAGS.institutions], ["/", "/biography"]);
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { error: "Failed to save institutional information." },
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
      organization_name?: string;
      role_title?: string;
      period?: string;
      description?: string;
      is_published?: boolean;
    };
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "ID is required." }, { status: 400 });
    }

    const item = await updateInstitution(id, {
      organization_name: (body.organization_name ?? "").trim(),
      role_title: (body.role_title ?? "").trim(),
      period: (body.period ?? "").trim(),
      description: (body.description ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
    });
    invalidatePublicCache([CACHE_TAGS.institutions], ["/", "/biography"]);
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { error: "Failed to update institutional information." },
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
    return NextResponse.json({ error: "ID is required." }, { status: 400 });
  }

  await deleteInstitution(id);
  invalidatePublicCache([CACHE_TAGS.institutions], ["/", "/biography"]);
  return NextResponse.json({ ok: true });
}
