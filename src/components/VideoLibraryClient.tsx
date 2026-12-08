"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Calendar, Play, PlayCircle, Search, X } from "lucide-react";

export interface VideoItem {
  id: number;
  section: string;
  title: string;
  youtube_url: string;
  youtube_id: string;
  description: string;
  category: string;
  thumbnail_url: string;
  video_date: string;
}

interface VideoLibraryClientProps {
  videos: VideoItem[];
  emptyMessage: string;
}

export default function VideoLibraryClient({
  videos,
  emptyMessage,
}: VideoLibraryClientProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [showEmbedHelp, setShowEmbedHelp] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return ["All", ...Array.from(set)];
  }, [videos]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      const catMatch =
        selectedCategory === "All" || v.category === selectedCategory;
      const searchMatch =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [videos, search, selectedCategory]);

  return (
    <div>
      {videos.length > 0 && (
        <div className="white-ui-card mb-7 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B5ED7]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos by title or topic..."
              className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] py-3 pl-11 pr-4 text-sm text-[#0F2A78] placeholder-slate-400 outline-none transition focus:border-[#0B5ED7] focus:bg-white"
            />
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition active:scale-95 ${
                  selectedCategory === cat
                    ? "bg-[#0B5ED7] text-white shadow-md"
                    : "border border-slate-200 bg-[#F4F7FC] text-[#0F2A78] hover:bg-blue-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="white-ui-card flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
            <PlayCircle className="h-7 w-7" />
          </div>
          <p className="mt-4 max-w-md text-sm font-medium text-slate-600">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <article
              key={video.id}
              className="white-ui-card group flex flex-col justify-between overflow-hidden rounded-3xl"
            >
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveVideo(video);
                    setShowEmbedHelp(false);
                  }}
                  className="relative block aspect-video w-full overflow-hidden bg-slate-900 text-left"
                >
                  <img
                    src={
                      video.thumbnail_url ||
                      `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`
                    }
                    alt={video.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/10">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EF231A] text-white shadow-xl transition group-hover:scale-110">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                  </div>
                  {video.category && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#0B5ED7] shadow">
                      {video.category}
                    </span>
                  )}
                </button>

                <div className="p-5 pb-3">
                  <h3 className="line-clamp-2 text-lg font-extrabold text-[#0F2A78]">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {video.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5 pt-2">
                {video.video_date && (
                  <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5ED7]">
                    <Calendar className="h-3.5 w-3.5" />
                    {video.video_date}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveVideo(video);
                    setShowEmbedHelp(false);
                  }}
                  className="white-ui-btn-blue inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-bold"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Watch Video Inside App</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Embedded In-App Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-3 backdrop-blur-md sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white text-[#0F2A78] shadow-2xl">
            <div className="flex items-start justify-between gap-4 bg-[#0B5ED7] px-5 py-4 text-white">
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {activeVideo.category}
                </span>
                <h3 className="mt-1 text-base font-bold text-white sm:text-xl">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
                aria-label="Close video player"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <iframe
                key={activeVideo.youtube_id}
                src={`https://www.youtube.com/embed/${activeVideo.youtube_id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={activeVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <div className="space-y-3 bg-white px-5 py-4">
              {activeVideo.description && (
                <p className="text-sm leading-relaxed text-slate-700">
                  {activeVideo.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => setShowEmbedHelp((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 font-semibold text-[#0B5ED7] transition hover:bg-blue-100"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  Video not playing / Embedding restricted?
                </button>
                {activeVideo.video_date && <span>{activeVideo.video_date}</span>}
              </div>

              {showEmbedHelp && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                  This video is configured to play directly inside this application. If YouTube shows an embedding restriction message, the video owner has disabled external embedding in YouTube Studio for this video.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
