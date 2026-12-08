"use client";

import { useMemo, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  FolderOpen,
  X,
  ZoomIn,
} from "lucide-react";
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
      <div className="white-ui-card mb-7 space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition active:scale-95 ${
              selectedCategory === "All"
                ? "bg-[#0B5ED7] text-white shadow-md"
                : "border border-slate-200 bg-[#F4F7FC] text-[#0F2A78] hover:bg-blue-50"
            }`}
          >
            All Categories
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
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

        {albums.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5ED7]">
              <FolderOpen className="h-4 w-4" />
              Album:
            </span>
            <select
              value={selectedAlbumId}
              onChange={(e) => setSelectedAlbumId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F4F7FC] px-3.5 py-2 text-xs font-semibold text-[#0F2A78] outline-none focus:border-[#0B5ED7]"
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
        <div className="white-ui-card flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
            <Camera className="h-7 w-7" />
          </div>
          <p className="mt-4 max-w-md text-sm font-medium text-slate-600">
            No photographs published in this category yet. Photographs uploaded via the Admin Panel will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo, idx) => (
            <div
              key={photo.id}
              className="white-ui-card group flex flex-col justify-between overflow-hidden rounded-3xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left"
              >
                <img
                  src={photo.image_url}
                  alt={photo.title || photo.category}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/25">
                  <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-[#0B5ED7] text-white opacity-0 shadow-xl transition group-hover:scale-100 group-hover:opacity-100">
                    <ZoomIn className="h-5 w-5" />
                  </span>
                </div>
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0B5ED7] shadow">
                  {photo.category}
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  {photo.title && (
                    <h3 className="text-base font-extrabold text-[#0F2A78]">
                      {photo.title}
                    </h3>
                  )}
                  {photo.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {photo.description}
                    </p>
                  )}
                  {photo.album_title && (
                    <p className="mt-2 text-[11px] font-semibold text-[#0B5ED7]">
                      Album: {photo.album_title}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="white-ui-btn-blue inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-bold"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>View</span>
                  </button>
                  {photo.allow_download === 1 && (
                    <a
                      href={getDownloadHref(photo.image_url)}
                      download
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-[#0B5ED7] transition hover:bg-blue-100 active:scale-95"
                      title="Download original photograph"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title || activePhoto.category}
        >
          <div className="flex items-center justify-between bg-[#0B5ED7] px-4 py-3 sm:px-6">
            <div className="min-w-0 pr-3">
              <p className="truncate text-xs font-semibold text-blue-100">
                {activePhoto.category}
                {GALLERY_CATEGORY_LABELS_ML[activePhoto.category]
                  ? ` • ${GALLERY_CATEGORY_LABELS_ML[activePhoto.category]}`
                  : ""}
              </p>
              {activePhoto.title && (
                <h3 className="truncate text-base font-bold sm:text-lg">
                  {activePhoto.title}
                </h3>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {activePhoto.allow_download === 1 && (
                <a
                  href={getDownloadHref(activePhoto.image_url)}
                  download
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0B5ED7] shadow hover:bg-blue-50"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white hover:bg-white/25"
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
                className="absolute left-3 z-10 rounded-full border border-white/20 bg-black/60 p-3 text-white shadow-lg transition hover:bg-[#0B5ED7]"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={activePhoto.image_url}
              alt={activePhoto.title || activePhoto.category}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl"
              decoding="async"
            />

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                }
                className="absolute right-3 z-10 rounded-full border border-white/20 bg-black/60 p-3 text-white shadow-lg transition hover:bg-[#0B5ED7]"
                aria-label="Next photograph"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {activePhoto.description && (
            <div className="border-t border-white/10 bg-slate-900 px-6 py-3 text-center text-sm text-slate-200">
              {activePhoto.description}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
