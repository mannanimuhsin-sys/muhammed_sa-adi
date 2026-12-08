import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import {
  createArticle,
  deleteArticle,
  listArticles,
  updateArticle,
} from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;
  const articles = await listArticles(isAdmin);
  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      summary?: string;
      content?: string;
      published_date?: string;
      is_published?: boolean;
    };

    const title = (body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }

    const article = await createArticle({
      title,
      category: (body.category ?? "Article").trim() || "Article",
      summary: (body.summary ?? "").trim(),
      content: (body.content ?? "").trim(),
      published_date: (body.published_date ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
    });
    invalidatePublicCache([CACHE_TAGS.articles], ["/biography"]);
    return NextResponse.json({ ok: true, article });
  } catch {
    return NextResponse.json(
      { error: "Failed to save article." },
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
      category?: string;
      summary?: string;
      content?: string;
      published_date?: string;
      is_published?: boolean;
    };
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Article ID is required." }, { status: 400 });
    }

    const article = await updateArticle(id, {
      title: (body.title ?? "").trim(),
      category: (body.category ?? "Article").trim() || "Article",
      summary: (body.summary ?? "").trim(),
      content: (body.content ?? "").trim(),
      published_date: (body.published_date ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
    });
    invalidatePublicCache([CACHE_TAGS.articles], ["/biography"]);
    return NextResponse.json({ ok: true, article });
  } catch {
    return NextResponse.json(
      { error: "Failed to update article." },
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
    return NextResponse.json({ error: "Article ID is required." }, { status: 400 });
  }

  await deleteArticle(id);
  invalidatePublicCache([CACHE_TAGS.articles], ["/biography"]);
  return NextResponse.json({ ok: true });
}
