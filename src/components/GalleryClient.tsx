"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, FolderOpen, X, ZoomIn } from "lucide-react";
import { GALLERY_CATEGORIES, GALLERY_CATEGORY_LABELS_ML } from "@/lib/constants";

export interface GalleryPhotoItem {
  id: number;
  title: string;
  description: string;
  category: string;
  album_id: number | null;
  album_title: string | null;
  image_url: string;
  allow_download: number;
}

export interface GalleryAlbumItem {
  id: number;
  title: string;
  category: string;
  description: string;
}

interface GalleryClientProps {
  photos: GalleryPhotoItem[];
  albums: GalleryAlbumItem[];
}

export default function GalleryClient({ photos, albums }: GalleryClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      const catMatch =
        selectedCategory === "All" || photo.category === selectedCategory;
      const albumMatch =
        selectedAlbumId === "All" ||
        String(photo.album_id ?? "") === selectedAlbumId;
      return catMatch && albumMatch;
    });
  }, [photos, selectedCategory, selectedAlbumId]);

  const activePhoto =
    lightboxIndex !== null ? filteredPhotos[lightboxIndex] ?? null : null;

  const getDownloadHref = (url: string) => {
    if (url.startsWith("/api/uploads/")) {
      return `${url}?download=1`;
    }
    return url;
  };

  return (
    <div>
      {/* Filters */}
      <div className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCategory === "All"
                ? "bg-[#0B1F3A] text-[#D4B46A] shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-[#C8A253]"
            }`}
          >
            All Categories
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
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

        {albums.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A]">
              <FolderOpen className="h-4 w-4 text-[#C8A253]" />
              Album:
            </span>
            <select
              value={selectedAlbumId}
              onChange={(e) => setSelectedAlbumId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#0B1F3A] outline-none focus:border-[#C8A253]"
            >
              <option value="All">All Albums</option>
              {albums.map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.title} ({a.category})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Photo Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <p className="text-sm font-medium text-slate-600">
            No photographs published in this category yet. Photographs uploaded via the Admin Panel will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo, idx) => (
            <div
              key={photo.id}
              className="app-card group overflow-hidden rounded-3xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left"
              >
                <img
                  src={photo.image_url}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#061326]/0 transition group-hover:bg-[#061326]/30">
                  <span className="flex h-11 w-11 scale-90 items-center justify-center rounded-full bg-[#0B1F3A]/90 text-[#D4B46A] opacity-0 shadow-lg transition group-hover:scale-100 group-hover:opacity-100">
                    <ZoomIn className="h-5 w-5" />
                  </span>
                </div>
              </button>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B38B3A]">
                      {photo.category}
                    </span>
                    <h3 className="font-display mt-0.5 text-base font-semibold text-[#0B1F3A]">
                      {photo.title}
                    </h3>
                  </div>
                  {photo.allow_download === 1 && (
                    <a
                      href={getDownloadHref(photo.image_url)}
                      download
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#0B1F3A] transition hover:border-[#C8A253] hover:bg-[#F7F0DF]/40"
                      title="Download original photograph"
                    >
                      <Download className="h-3.5 w-3.5 text-[#C8A253]" />
                      Save
                    </a>
                  )}
                </div>
                {photo.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                    {photo.description}
                  </p>
                )}
                {photo.album_title && (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Album: {photo.album_title}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#061326]/95 text-white backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <div>
              <p className="text-xs text-[#D4B46A]">
                {activePhoto.category}
                {GALLERY_CATEGORY_LABELS_ML[activePhoto.category]
                  ? ` • ${GALLERY_CATEGORY_LABELS_ML[activePhoto.category]}`
                  : ""}
              </p>
              <h3 className="font-display text-base font-semibold sm:text-lg">
                {activePhoto.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {activePhoto.allow_download === 1 && (
                <a
                  href={getDownloadHref(activePhoto.image_url)}
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8A253]/50 bg-[#C8A253]/15 px-3 py-1.5 text-xs font-medium text-[#D4B46A] transition hover:bg-[#C8A253] hover:text-[#0B1F3A]"
                >
                  <Download className="h-4 w-4" />
                  Download
                </a>
              )}
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10"
                aria-label="Close lightbox"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4">
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + filteredPhotos.length) %
                      filteredPhotos.length
                  )
                }
                className="absolute left-3 z-10 rounded-full border border-white/20 bg-[#0B1F3A]/80 p-2.5 text-white hover:bg-[#C8A253] hover:text-[#0B1F3A]"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={activePhoto.image_url}
              alt={activePhoto.title}
              className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-2xl"
            />

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                }
                className="absolute right-3 z-10 rounded-full border border-white/20 bg-[#0B1F3A]/80 p-2.5 text-white hover:bg-[#C8A253] hover:text-[#0B1F3A]"
                aria-label="Next photograph"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {activePhoto.description && (
            <div className="border-t border-white/10 bg-[#08172C] px-6 py-3 text-center text-sm text-slate-300">
              {activePhoto.description}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
