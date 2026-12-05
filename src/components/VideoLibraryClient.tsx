"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Calendar, Play, Search, X } from "lucide-react";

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
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos by title or topic..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#0B1F3A] outline-none transition focus:border-[#C8A253] focus:ring-2 focus:ring-[#C8A253]/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-[#0B1F3A] text-[#D4B46A] shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#C8A253]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-600">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <article
              key={video.id}
              onClick={() => {
                setActiveVideo(video);
                setShowEmbedHelp(false);
              }}
              className="app-card group cursor-pointer overflow-hidden rounded-3xl active:scale-[0.99]"
            >
              <div className="relative aspect-video overflow-hidden bg-[#0B1F3A]">
                <img
                  src={
                    video.thumbnail_url ||
                    `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`
                  }
                  alt={video.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#061326]/35 transition group-hover:bg-[#061326]/20">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D4B46A]/80 bg-[#0B1F3A]/90 text-[#D4B46A] shadow-lg transition group-hover:scale-110 group-hover:bg-[#C8A253] group-hover:text-[#0B1F3A]">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                </div>
                {video.category && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#0B1F3A]/85 px-2.5 py-1 text-[11px] font-medium text-[#D4B46A] backdrop-blur-sm">
                    {video.category}
                  </span>
                )}
              </div>

              <div className="p-5">
                <h3 className="font-display line-clamp-2 text-lg font-semibold text-[#0B1F3A] group-hover:text-[#1b3b5f]">
                  {video.title}
                </h3>
                {video.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {video.description}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#0B1F3A]">
                    <Play className="h-3.5 w-3.5 text-[#C8A253]" />
                    Watch Video
                  </span>
                  {video.video_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {video.video_date}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Embedded In-Site Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061326]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#C8A253]/40 bg-[#0B1F3A] text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D4B46A]">
                  {activeVideo.category}
                </span>
                <h3 className="font-display mt-0.5 text-lg font-semibold text-white sm:text-xl">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="rounded-lg border border-white/15 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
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
                  className="inline-flex items-center gap-1.5 text-[#D4B46A] hover:underline"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  Video not playing / Embedding restricted?
                </button>
                {activeVideo.video_date && <span>{activeVideo.video_date}</span>}
              </div>

              {showEmbedHelp && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
                  This video is configured to play directly inside this website. If YouTube shows an embedding restriction message, the video owner has disabled external embedding in YouTube Studio for this video.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
