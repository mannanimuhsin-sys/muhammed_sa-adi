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
        <div className="app-card mb-8 flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0D6E6E]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos by title or topic..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] py-3 pl-11 pr-4 text-sm text-[#0B1F3A] outline-none transition focus:border-[#0D6E6E] focus:bg-white focus:ring-2 focus:ring-[#0D6E6E]/15"
            />
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-2xl px-4 py-2 text-xs font-bold transition active:scale-95 ${
                  selectedCategory === cat
                    ? "app-gradient-royal shadow-md"
                    : "border border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:border-[#C8A253]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="app-card flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#153A6E] to-[#0D6E6E] text-[#E2C275] shadow-md">
            <PlayCircle className="h-7 w-7" />
          </div>
          <p className="mt-4 max-w-md text-sm font-medium text-slate-600">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <article
              key={video.id}
              className="app-card group flex flex-col justify-between overflow-hidden rounded-3xl"
            >
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveVideo(video);
                    setShowEmbedHelp(false);
                  }}
                  className="relative block aspect-video w-full overflow-hidden bg-[#071426] text-left"
                >
                  <img
                    src={
                      video.thumbnail_url ||
                      `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`
                    }
                    alt={video.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-[#071426]/70 via-[#071426]/20 to-transparent transition group-hover:from-[#071426]/50">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E2C275]/80 bg-gradient-to-br from-[#C8A253] to-[#E2C275] text-[#071426] shadow-xl transition group-hover:scale-110">
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                  </div>
                  {video.category && (
                    <span className="absolute left-3 top-3 rounded-xl border border-white/15 bg-[#071426]/85 px-3 py-1 text-[11px] font-bold text-[#E2C275] backdrop-blur-md">
                      {video.category}
                    </span>
                  )}
                </button>

                <div className="p-5 pb-3">
                  <h3 className="font-display line-clamp-2 text-lg font-bold text-[#0B1F3A]">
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
                  <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-[#0D6E6E]" />
                    {video.video_date}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveVideo(video);
                    setShowEmbedHelp(false);
                  }}
                  className="app-gradient-royal inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold"
                >
                  <Play className="h-4 w-4 fill-current text-[#E2C275]" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050F1E]/90 p-3 backdrop-blur-md sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#C8A253]/45 bg-[#071426] text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-[#0B1F3A] to-[#0D5C63]/50 px-5 py-4">
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-[#C8A253]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E2C275]">
                  {activeVideo.category}
                </span>
                <h3 className="font-display mt-1 text-base font-bold text-white sm:text-xl">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-slate-200 transition hover:bg-white/20 active:scale-95"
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

            <div className="space-y-3 bg-[#08172C] px-5 py-4">
              {activeVideo.description && (
                <p className="text-sm leading-relaxed text-slate-200">
                  {activeVideo.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() => setShowEmbedHelp((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C8A253]/30 bg-[#C8A253]/10 px-3 py-1.5 font-semibold text-[#E2C275] transition hover:bg-[#C8A253]/20"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  Video not playing / Embedding restricted?
                </button>
                {activeVideo.video_date && <span>{activeVideo.video_date}</span>}
              </div>

              {showEmbedHelp && (
                <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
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
