"use client";

import { useEffect, useState } from "react";
import { Edit3, FolderPlus, Plus, Trash2 } from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { ImageUploadControl, type ToastMessage } from "./AdminShared";

interface Album {
  id: number;
  title: string;
  category: string;
  description: string;
}

interface Photo {
  id: number;
  title: string;
  description: string;
  category: string;
  album_id: number | null;
  album_title: string | null;
  image_url: string;
  allow_download: number;
  is_published: number;
}

export default function GalleryManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  // Album form
  const [albumTitle, setAlbumTitle] = useState("");
  const [albumCategory, setAlbumCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [albumDesc, setAlbumDesc] = useState("");

  // Photo form
  const [editingPhotoId, setEditingPhotoId] = useState<number | null>(null);
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoDesc, setPhotoDesc] = useState("");
  const [photoCategory, setPhotoCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [photoAlbumId, setPhotoAlbumId] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [allowDownload, setAllowDownload] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  async function loadAll() {
    setLoading(true);
    try {
      const [albRes, phoRes] = await Promise.all([
        fetch("/api/gallery/albums"),
        fetch("/api/gallery/photos?all=1"),
      ]);
      const albData = (await albRes.json()) as { albums?: Album[] };
      const phoData = (await phoRes.json()) as { photos?: Photo[] };
      setAlbums(albData.albums || []);
      setPhotos(phoData.photos || []);
    } catch {
      onToast({ type: "error", text: "Failed to load gallery data." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateAlbum(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/gallery/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: albumTitle,
        category: albumCategory,
        description: albumDesc,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast({ type: "error", text: data.error || "Failed to create album." });
      return;
    }
    onToast({ type: "success", text: "Album created." });
    setAlbumTitle("");
    setAlbumDesc("");
    await loadAll();
  }

  async function handleDeleteAlbum(id: number) {
    if (!confirm("Delete this album? Photos inside will remain ungrouped.")) return;
    const res = await fetch(`/api/gallery/albums?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast({ type: "success", text: "Album deleted." });
      await loadAll();
    }
  }

  function resetPhotoForm() {
    setEditingPhotoId(null);
    setPhotoTitle("");
    setPhotoDesc("");
    setPhotoCategory(GALLERY_CATEGORIES[0]);
    setPhotoAlbumId("");
    setPhotoUrl("");
    setAllowDownload(true);
    setIsPublished(true);
  }

  function startEditPhoto(p: Photo) {
    setEditingPhotoId(p.id);
    setPhotoTitle(p.title);
    setPhotoDesc(p.description);
    setPhotoCategory(p.category);
    setPhotoAlbumId(p.album_id ? String(p.album_id) : "");
    setPhotoUrl(p.image_url);
    setAllowDownload(p.allow_download === 1);
    setIsPublished(p.is_published === 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSavePhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!photoUrl) {
      onToast({ type: "error", text: "Please upload a photograph first." });
      return;
    }

    const method = editingPhotoId ? "PUT" : "POST";
    const res = await fetch("/api/gallery/photos", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingPhotoId ?? undefined,
        title: photoTitle,
        description: photoDesc,
        category: photoCategory,
        album_id: photoAlbumId ? Number(photoAlbumId) : null,
        image_url: photoUrl,
        allow_download: allowDownload,
        is_published: isPublished,
      }),
    });

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast({ type: "error", text: data.error || "Failed to save photograph." });
      return;
    }

    onToast({
      type: "success",
      text: editingPhotoId
        ? "Photograph updated."
        : "Photograph uploaded and saved!",
    });
    resetPhotoForm();
    await loadAll();
  }

  async function handleDeletePhoto(id: number) {
    if (!confirm("Delete this photograph permanently?")) return;
    const res = await fetch(`/api/gallery/photos?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast({ type: "success", text: "Photograph deleted." });
      await loadAll();
    }
  }

  return (
    <div className="space-y-8">
      {/* Upload / Edit Photograph */}
      <form
        onSubmit={handleSavePhoto}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
            {editingPhotoId ? "Edit Photograph Details" : "Upload New Photograph"}
          </h2>
          {editingPhotoId && (
            <button
              type="button"
              onClick={resetPhotoForm}
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {!editingPhotoId && (
            <div className="sm:col-span-2">
              <ImageUploadControl
                label="Photograph File *"
                currentUrl={photoUrl}
                onUploaded={(url) => setPhotoUrl(url)}
                onError={(msg) => onToast({ type: "error", text: msg })}
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Photo Title *
            </label>
            <input
              type="text"
              required
              value={photoTitle}
              onChange={(e) => setPhotoTitle(e.target.value)}
              placeholder="Enter photograph title"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Category *
            </label>
            <select
              value={photoCategory}
              onChange={(e) => setPhotoCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Album (Optional)
            </label>
            <select
              value={photoAlbumId}
              onChange={(e) => setPhotoAlbumId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            >
              <option value="">No Album</option>
              {albums.map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-center gap-2 pt-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Allow visitors to download original photo
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Publish in public Gallery
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Description
            </label>
            <textarea
              rows={2}
              value={photoDesc}
              onChange={(e) => setPhotoDesc(e.target.value)}
              placeholder="Optional caption or context"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] shadow-sm hover:bg-[#102A43]"
        >
          <Plus className="h-4 w-4" />
          <span>{editingPhotoId ? "Update Photograph" : "Save Photograph"}</span>
        </button>
      </form>

      {/* Create Album */}
      <form
        onSubmit={handleCreateAlbum}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h3 className="font-display mb-4 text-lg font-bold text-[#0B1F3A]">
          Albums ({albums.length})
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={albumTitle}
            onChange={(e) => setAlbumTitle(e.target.value)}
            placeholder="New album title"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
          />
          <select
            value={albumCategory}
            onChange={(e) => setAlbumCategory(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C8A253] bg-[#F7F0DF]/50 px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-[#F7F0DF]"
          >
            <FolderPlus className="h-4 w-4" />
            Create Album
          </button>
        </div>

        {albums.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {albums.map((a) => (
              <div
                key={a.id}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs"
              >
                <span className="font-semibold text-[#0B1F3A]">{a.title}</span>
                <span className="text-slate-500">({a.category})</span>
                <button
                  type="button"
                  onClick={() => handleDeleteAlbum(a.id)}
                  className="text-red-500 hover:text-red-700"
                  aria-label={`Delete album ${a.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Photos List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-display mb-4 text-lg font-bold text-[#0B1F3A]">
          Uploaded Photographs ({photos.length})
        </h3>
        {loading ? (
          <p className="text-sm text-slate-500">Loading photographs...</p>
        ) : photos.length === 0 ? (
          <p className="text-sm text-slate-500">No photographs uploaded yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={p.image_url}
                  alt={p.title}
                  className="h-40 w-full object-cover bg-slate-100"
                />
                <div className="p-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B38B3A]">
                    {p.category}
                  </span>
                  <h4 className="text-sm font-bold text-[#0B1F3A]">{p.title}</h4>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {p.is_published === 1 ? "Published" : "Unpublished"} •{" "}
                    {p.allow_download === 1 ? "Downloadable" : "Protected"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPhoto(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#0B1F3A] hover:bg-slate-50"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(p.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
