"use client";

import { useEffect, useMemo, useState } from "react";
import { Edit3, Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import { extractYouTubeId, getDefaultYouTubeThumbnail } from "@/lib/youtube";
import { ImageUploadControl, type ToastMessage } from "./AdminShared";

interface AdminVideo {
  id: number;
  section: "class" | "dars" | "college";
  title: string;
  youtube_url: string;
  youtube_id: string;
  description: string;
  category: string;
  thumbnail_url: string;
  video_date: string;
  is_published: number;
}

export default function VideoManagerPanel({
  section,
  heading,
  onToast,
}: {
  section: "class" | "dars" | "college";
  heading: string;
  onToast: (t: ToastMessage) => void;
}) {
  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [videoDate, setVideoDate] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const previewYoutubeId = useMemo(
    () => extractYouTubeId(youtubeUrl),
    [youtubeUrl]
  );

  async function loadVideos() {
    setLoading(true);
    try {
      const res = await fetch(`/api/videos?section=${section}&all=1`);
      const data = (await res.json()) as { videos?: AdminVideo[] };
      setVideos(data.videos || []);
    } catch {
      onToast({ type: "error", text: "Failed to load videos." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setYoutubeUrl("");
    setDescription("");
    setCategory("General");
    setThumbnailUrl("");
    setVideoDate("");
    setIsPublished(true);
  }

  function startEdit(v: AdminVideo) {
    setEditingId(v.id);
    setTitle(v.title);
    setYoutubeUrl(v.youtube_url);
    setDescription(v.description);
    setCategory(v.category || "General");
    setThumbnailUrl(v.thumbnail_url);
    setVideoDate(v.video_date);
    setIsPublished(v.is_published === 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const payload = {
        id: editingId ?? undefined,
        section,
        title,
        youtube_url: youtubeUrl,
        description,
        category,
        thumbnail_url: thumbnailUrl,
        video_date: videoDate,
        is_published: isPublished,
      };

      const res = await fetch("/api/videos", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast({ type: "error", text: data.error || "Could not save video." });
        return;
      }

      onToast({
        type: "success",
        text: editingId ? "Video updated successfully." : "Video saved and published!",
      });
      resetForm();
      await loadVideos();
    } catch {
      onToast({ type: "error", text: "Network error while saving video." });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(v: AdminVideo) {
    try {
      const res = await fetch("/api/videos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: v.id,
          title: v.title,
          youtube_url: v.youtube_url,
          description: v.description,
          category: v.category,
          thumbnail_url: v.thumbnail_url,
          video_date: v.video_date,
          is_published: v.is_published !== 1,
        }),
      });
      if (res.ok) {
        onToast({
          type: "success",
          text: v.is_published === 1 ? "Video unpublished." : "Video published.",
        });
        await loadVideos();
      }
    } catch {
      onToast({ type: "error", text: "Failed to update publish status." });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this video permanently?")) return;
    try {
      const res = await fetch(`/api/videos?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        onToast({ type: "success", text: "Video deleted." });
        await loadVideos();
      }
    } catch {
      onToast({ type: "error", text: "Failed to delete video." });
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
    );
  }, [videos, search]);

  return (
    <div className="space-y-8">
      {/* Add / Edit Video Form */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
            {editingId ? `Edit ${heading} Video` : `Add New ${heading} Video`}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              1. Video Heading / Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter video title"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              2. YouTube Video URL * (watch?v=, youtu.be/, embed/, shorts/)
            </label>
            <input
              type="text"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
            {youtubeUrl.trim() && (
              <div className="mt-2 flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 text-xs">
                {previewYoutubeId ? (
                  <>
                    <img
                      src={
                        thumbnailUrl ||
                        getDefaultYouTubeThumbnail(previewYoutubeId)
                      }
                      alt="YouTube thumbnail preview"
                      className="h-12 w-20 rounded object-cover"
                    />
                    <span className="font-medium text-emerald-700">
                      Valid YouTube ID detected: <code>{previewYoutubeId}</code>
                    </span>
                  </>
                ) : (
                  <span className="font-medium text-red-600">
                    Could not recognize a valid YouTube Video ID from this URL.
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              3. Short Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of the lecture or lesson"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              4. Video Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Tafsir, Hadith, Fiqh, General"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              5. Date (Optional)
            </label>
            <input
              type="date"
              value={videoDate}
              onChange={(e) => setVideoDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadControl
              label="6. Custom Thumbnail Image (Optional — auto-retrieved from YouTube if left blank)"
              currentUrl={thumbnailUrl}
              defaultPreset="16:9"
              onUploaded={(url) => setThumbnailUrl(url)}
              onError={(msg) => onToast({ type: "error", text: msg })}
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id={`pub-${section}`}
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#0B1F3A]"
            />
            <label
              htmlFor={`pub-${section}`}
              className="text-xs font-semibold text-[#0B1F3A]"
            >
              7. Publish immediately on public website
            </label>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] shadow-sm transition hover:bg-[#102A43] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Video"
                : "SAVE / PUBLISH"}
            </span>
          </button>
        </div>
      </form>

      {/* Existing Videos List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
            Manage {heading} Videos ({videos.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search existing..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#C8A253]"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading videos...</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-slate-500">No videos found.</p>
        ) : (
          <div className="space-y-3">
            {filtered.map((v) => (
              <div
                key={v.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={
                      v.thumbnail_url ||
                      getDefaultYouTubeThumbnail(v.youtube_id)
                    }
                    alt={v.title}
                    className="h-16 w-24 shrink-0 rounded-lg object-cover bg-slate-100"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#F7F0DF] px-2 py-0.5 text-[10px] font-semibold text-[#0B1F3A]">
                        {v.category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          v.is_published === 1
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {v.is_published === 1 ? "Published" : "Unpublished"}
                      </span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-[#0B1F3A]">
                      {v.title}
                    </h4>
                    {v.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                        {v.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {v.is_published === 1 ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#0B1F3A] hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
