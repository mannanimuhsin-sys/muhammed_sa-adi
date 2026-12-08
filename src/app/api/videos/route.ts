import { NextResponse } from "next/server";
import { CACHE_TAGS, invalidatePublicCache } from "@/lib/public-data";
import { isAdminAuthenticated, requireAdmin } from "@/lib/session";
import { createVideo, deleteVideo, listVideos, updateVideo } from "@/lib/store";
import { extractYouTubeId, getDefaultYouTubeThumbnail } from "@/lib/youtube";

const VALID_SECTIONS = new Set(["class", "dars", "college"]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const section = url.searchParams.get("section");
  const includeAll = url.searchParams.get("all") === "1";
  const isAdmin = includeAll ? await isAdminAuthenticated() : false;

  const validSection = section && VALID_SECTIONS.has(section) ? section : null;
  const videos = await listVideos(validSection, isAdmin);
  return NextResponse.json({ videos });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      section?: string;
      title?: string;
      youtube_url?: string;
      description?: string;
      category?: string;
      thumbnail_url?: string;
      video_date?: string;
      is_published?: boolean;
    };

    const section = (body.section ?? "").trim();
    const title = (body.title ?? "").trim();
    const youtubeUrl = (body.youtube_url ?? "").trim();

    if (!VALID_SECTIONS.has(section)) {
      return NextResponse.json({ error: "Invalid video section." }, { status: 400 });
    }
    if (!title || !youtubeUrl) {
      return NextResponse.json(
        { error: "Title and YouTube URL are required." },
        { status: 400 }
      );
    }

    const youtubeId = extractYouTubeId(youtubeUrl);
    if (!youtubeId) {
      return NextResponse.json(
        { error: "Invalid YouTube URL. Please paste a valid watch, youtu.be, embed, or shorts link." },
        { status: 400 }
      );
    }

    const customThumb = (body.thumbnail_url ?? "").trim();
    const thumbnailUrl = customThumb || getDefaultYouTubeThumbnail(youtubeId);

    const video = await createVideo({
      section: section as "class" | "dars" | "college",
      title,
      youtube_url: youtubeUrl,
      youtube_id: youtubeId,
      description: (body.description ?? "").trim(),
      category: (body.category ?? "General").trim() || "General",
      thumbnail_url: thumbnailUrl,
      video_date: (body.video_date ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
    });

    invalidatePublicCache([CACHE_TAGS.videos], ["/class", "/dars", "/hifzul-quran-college"]);
    return NextResponse.json({ ok: true, video });
  } catch {
    return NextResponse.json(
      { error: "Failed to save video." },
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
      youtube_url?: string;
      description?: string;
      category?: string;
      thumbnail_url?: string;
      video_date?: string;
      is_published?: boolean;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Video ID is required." }, { status: 400 });
    }

    const title = (body.title ?? "").trim();
    const youtubeUrl = (body.youtube_url ?? "").trim();
    const youtubeId = extractYouTubeId(youtubeUrl);

    if (!title || !youtubeId) {
      return NextResponse.json(
        { error: "Valid title and YouTube URL are required." },
        { status: 400 }
      );
    }

    const customThumb = (body.thumbnail_url ?? "").trim();
    const thumbnailUrl = customThumb || getDefaultYouTubeThumbnail(youtubeId);

    const video = await updateVideo(id, {
      title,
      youtube_url: youtubeUrl,
      youtube_id: youtubeId,
      description: (body.description ?? "").trim(),
      category: (body.category ?? "General").trim() || "General",
      thumbnail_url: thumbnailUrl,
      video_date: (body.video_date ?? "").trim(),
      is_published: body.is_published === false ? 0 : 1,
    });

    invalidatePublicCache([CACHE_TAGS.videos], ["/class", "/dars", "/hifzul-quran-college"]);
    return NextResponse.json({ ok: true, video });
  } catch {
    return NextResponse.json(
      { error: "Failed to update video." },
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
    return NextResponse.json({ error: "Video ID is required." }, { status: 400 });
  }

  await deleteVideo(id);
  invalidatePublicCache([CACHE_TAGS.videos], ["/class", "/dars", "/hifzul-quran-college"]);
  return NextResponse.json({ ok: true });
}
