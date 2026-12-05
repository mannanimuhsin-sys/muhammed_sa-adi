"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  Crop,
  Edit3,
  FolderPlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  UserCircle,
} from "lucide-react";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { type ToastMessage } from "./AdminShared";
import ImageCropModal from "./ImageCropModal";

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

interface SiteProfile {
  full_name_en: string;
  full_name_ml: string;
  designation_en: string;
  designation_ml: string;
  short_intro: string;
  official_photo_url: string;
}

export default function GalleryManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [updatingProfilePhoto, setUpdatingProfilePhoto] = useState(false);
  const [profileCropFile, setProfileCropFile] = useState<File | null>(null);

  const [albums, setAlbums] = useState<Album[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  // Album form
  const [albumTitle, setAlbumTitle] = useState("");
  const [albumCategory, setAlbumCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [albumDesc, setAlbumDesc] = useState("");

  // Photo form (title is optional; supports multi-photo crop queue)
  const [editingPhotoId, setEditingPhotoId] = useState<number | null>(null);
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoDesc, setPhotoDesc] = useState("");
  const [photoCategory, setPhotoCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [photoAlbumId, setPhotoAlbumId] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [allowDownload, setAllowDownload] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Crop queue for gallery uploads (1 or multiple photos)
  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [cropQueueTotal, setCropQueueTotal] = useState(0);
  const [cropQueueDone, setCropQueueDone] = useState(0);

  async function loadAll() {
    setLoading(true);
    try {
      const [profRes, albRes, phoRes] = await Promise.all([
        fetch("/api/profile"),
        fetch("/api/gallery/albums"),
        fetch("/api/gallery/photos?all=1"),
      ]);
      const profData = (await profRes.json()) as { profile?: SiteProfile };
      const albData = (await albRes.json()) as { albums?: Album[] };
      const phoData = (await phoRes.json()) as { photos?: Photo[] };
      if (profData.profile) setProfile(profData.profile);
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

  /* Part 1: Front Profile Photo Upload & Crop */
  function handleProfileFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileCropFile(file);
    e.target.value = "";
  }

  async function handleProfileCroppedConfirm(croppedFile: File) {
    setProfileCropFile(null);
    if (!profile) return;
    setUpdatingProfilePhoto(true);
    try {
      const formData = new FormData();
      formData.append("file", croppedFile);
      const upRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const upData = (await upRes.json()) as { url?: string; error?: string };
      if (!upRes.ok || !upData.url) {
        onToast({
          type: "error",
          text: upData.error || "Profile photo upload failed.",
        });
        return;
      }

      const saveRes = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          official_photo_url: upData.url,
        }),
      });
      if (saveRes.ok) {
        setProfile({ ...profile, official_photo_url: upData.url });
        onToast({
          type: "success",
          text: "Front Profile Photo cropped and updated on the homepage!",
        });
      } else {
        onToast({ type: "error", text: "Failed to update profile photo." });
      }
    } catch {
      onToast({ type: "error", text: "Network error uploading profile photo." });
    } finally {
      setUpdatingProfilePhoto(false);
    }
  }

  async function handleRemoveProfilePhoto() {
    if (!profile || !confirm("Remove current front profile photo?")) return;
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...profile,
        official_photo_url: "",
      }),
    });
    if (res.ok) {
      setProfile({ ...profile, official_photo_url: "" });
      onToast({ type: "success", text: "Front profile photo removed." });
    }
  }

  /* Part 2: Gallery Photo(s) Selection -> Crop Modal Queue */
  function handleGalleryFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setCropQueue(files);
    setCropQueueTotal(files.length);
    setCropQueueDone(0);
    e.target.value = "";
  }

  async function handleGalleryCropConfirm(croppedFile: File) {
    const remaining = cropQueue.slice(1);
    const isMulti = cropQueueTotal > 1;
    setCropQueue(remaining);
    setUploadingPhotos(true);

    try {
      const formData = new FormData();
      formData.append("file", croppedFile);
      const upRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const upData = (await upRes.json()) as { url?: string; error?: string };

      if (!upRes.ok || !upData.url) {
        onToast({
          type: "error",
          text: upData.error || "Photograph upload failed.",
        });
        return;
      }

      if (isMulti) {
        const saveRes = await fetch("/api/gallery/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: photoTitle.trim(),
            description: photoDesc.trim(),
            category: photoCategory,
            album_id: photoAlbumId ? Number(photoAlbumId) : null,
            image_url: upData.url,
            allow_download: allowDownload,
            is_published: isPublished,
          }),
        });
        const nextDone = cropQueueDone + (saveRes.ok ? 1 : 0);
        setCropQueueDone(nextDone);
        if (remaining.length === 0) {
          onToast({
            type: "success",
            text: `${nextDone} photographs cropped and published to Gallery!`,
          });
          setCropQueueTotal(0);
          await loadAll();
        }
      } else {
        setPhotoUrl(upData.url);
        setCropQueueTotal(0);
        onToast({
          type: "success",
          text: "Photo cropped & uploaded! Click 'Save to Gallery' below (title is optional).",
        });
      }
    } catch {
      onToast({ type: "error", text: "Error uploading photograph." });
    } finally {
      setUploadingPhotos(false);
    }
  }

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
      onToast({ type: "error", text: "Please choose a photograph first." });
      return;
    }

    const method = editingPhotoId ? "PUT" : "POST";
    const res = await fetch("/api/gallery/photos", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingPhotoId ?? undefined,
        title: photoTitle.trim(),
        description: photoDesc.trim(),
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
        : "Photograph saved to Gallery!",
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

  const activeGalleryCropFile = cropQueue[0] ?? null;

  return (
    <div className="space-y-6">
      {/* SECTION 1: Front Official Profile Photo Changer with Crop */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#0F9D68] bg-slate-100 shadow-sm">
              {profile?.official_photo_url ? (
                <img
                  src={profile.official_photo_url}
                  alt="Current Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <UserCircle className="h-10 w-10" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                1. Front Profile Photo
              </span>
              <h2 className="mt-1 text-lg font-bold text-[#0B1F3A]">
                Change Homepage Profile Photo
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose a photo and crop it cleanly for the circular homepage frame.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F9D68] px-4 py-2.5 text-xs font-bold text-white shadow transition hover:bg-[#0C8256] active:scale-95">
              {updatingProfilePhoto ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
              <span>
                {updatingProfilePhoto ? "Updating..." : "Choose & Crop Profile Photo"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleProfileFilePicked}
                disabled={updatingProfilePhoto}
                className="hidden"
              />
            </label>

            {profile?.official_photo_url && (
              <button
                type="button"
                onClick={handleRemoveProfilePhoto}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: Gallery Photos Upload (With Crop & Title Optional) */}
      <form
        onSubmit={handleSavePhoto}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700">
              2. Gallery Photos
            </span>
            <h2 className="mt-1 text-lg font-bold text-[#0B1F3A] sm:text-xl">
              {editingPhotoId
                ? "Edit Gallery Photograph"
                : "Upload & Crop Photos to Gallery (No Title Required)"}
            </h2>
          </div>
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
            <div className="min-w-0 sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#0B1F3A]">
                Select Photo(s) to Crop &amp; Upload *
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#C8A253]/70 bg-[#FBF5E6] px-4 py-2.5 text-xs font-bold text-[#0B1F3A] shadow-sm transition hover:bg-[#F4E6C3] active:scale-95">
                  {uploadingPhotos ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 text-[#B38B3A]" />
                  )}
                  <span>
                    {uploadingPhotos
                      ? "Uploading..."
                      : "Choose & Crop Photo(s)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryFilesSelected}
                    disabled={uploadingPhotos}
                    className="hidden"
                  />
                </label>

                {photoUrl && (
                  <div className="flex items-center gap-2">
                    <img
                      src={photoUrl}
                      alt="Uploaded preview"
                      className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                    />
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Crop className="h-3.5 w-3.5" /> Ready to Save
                    </span>
                  </div>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Each selected photo opens in the Crop editor (1:1, 4:3, 16:9, or Original).
              </p>
            </div>
          )}

          <div className="min-w-0">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Category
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

          <div className="min-w-0">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Photo Title (Optional)
            </label>
            <input
              type="text"
              value={photoTitle}
              onChange={(e) => setPhotoTitle(e.target.value)}
              placeholder="Optional — leave blank if not needed"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>

          <div className="min-w-0">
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

          <div className="flex flex-col justify-center gap-2 pt-1">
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

          <div className="min-w-0 sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={photoDesc}
              onChange={(e) => setPhotoDesc(e.target.value)}
              placeholder="Optional caption"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-bold text-[#E2C275] shadow transition hover:bg-[#102A43] sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{editingPhotoId ? "Update Photograph" : "Save to Gallery"}</span>
        </button>
      </form>

      {/* Uploaded Photos Grid with Prominent Delete Option */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-lg font-bold text-[#0B1F3A]">
          Uploaded Gallery Photographs ({photos.length})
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
                className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50"
              >
                <img
                  src={p.image_url}
                  alt={p.title || p.category}
                  className="h-44 w-full bg-slate-100 object-cover"
                />
                <div className="p-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B38B3A]">
                    {p.category}
                  </span>
                  {p.title && (
                    <h4 className="mt-0.5 text-sm font-bold text-[#0B1F3A]">
                      {p.title}
                    </h4>
                  )}
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {p.is_published === 1 ? "Published" : "Unpublished"} •{" "}
                    {p.allow_download === 1 ? "Downloadable" : "Protected"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPhoto(p)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(p.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Album */}
      <form
        onSubmit={handleCreateAlbum}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h3 className="mb-4 text-lg font-bold text-[#0B1F3A]">
          Albums ({albums.length})
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={albumTitle}
            onChange={(e) => setAlbumTitle(e.target.value)}
            placeholder="New album title"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <select
            value={albumCategory}
            onChange={(e) => setAlbumCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C8A253] bg-[#FBF5E6] px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-[#F4E6C3]"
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

      {/* Crop Modal for Front Profile Photo */}
      {profileCropFile && (
        <ImageCropModal
          file={profileCropFile}
          defaultPreset="1:1"
          circleGuide={true}
          label="Crop Front Profile Photo"
          onCancel={() => setProfileCropFile(null)}
          onConfirm={handleProfileCroppedConfirm}
        />
      )}

      {/* Crop Modal Queue for Gallery Photos */}
      {activeGalleryCropFile && (
        <ImageCropModal
          file={activeGalleryCropFile}
          defaultPreset="4:3"
          label={
            cropQueueTotal > 1
              ? `Crop Gallery Photo (${cropQueueTotal - cropQueue.length + 1} of ${cropQueueTotal})`
              : "Crop Gallery Photograph"
          }
          onCancel={() => {
            const remaining = cropQueue.slice(1);
            setCropQueue(remaining);
            if (remaining.length === 0) {
              setCropQueueTotal(0);
              if (cropQueueDone > 0) loadAll();
            }
          }}
          onConfirm={handleGalleryCropConfirm}
        />
      )}
    </div>
  );
}
