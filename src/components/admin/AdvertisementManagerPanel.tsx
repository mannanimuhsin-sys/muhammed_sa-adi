"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import AdCropModal from "./AdCropModal";
import { type ToastMessage } from "./AdminShared";

interface AdItem {
  id: number;
  image_url: string;
  storage_path: string;
  title: string;
  is_active: number;
  sort_order: number;
}

export default function AdvertisementManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [ads, setAds] = useState<AdItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [cropTotal, setCropTotal] = useState(0);
  const [cropDone, setCropDone] = useState(0);

  async function loadAds() {
    setLoading(true);
    try {
      const res = await fetch("/api/advertisements?all=1");
      const data = (await res.json()) as { advertisements?: AdItem[] };
      setAds(data.advertisements || []);
    } catch {
      onToast({ type: "error", text: "Failed to load advertisements." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setCropQueue(files);
    setCropTotal(files.length);
    setCropDone(0);
    e.target.value = "";
  }

  async function handleCropConfirm(croppedFile: File) {
    const remaining = cropQueue.slice(1);
    setCropQueue(remaining);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", croppedFile);
      const upRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const upData = (await upRes.json()) as {
        url?: string;
        filename?: string;
        error?: string;
      };

      if (!upRes.ok || !upData.url) {
        onToast({
          type: "error",
          text: upData.error || "Advertisement upload failed.",
        });
        return;
      }

      const nextOrder =
        ads.length > 0
          ? Math.max(...ads.map((a) => a.sort_order)) + 1 + cropDone
          : 1 + cropDone;

      const saveRes = await fetch("/api/advertisements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: upData.url,
          storage_path: upData.filename || "",
          title: title.trim(),
          is_active: true,
          sort_order: nextOrder,
        }),
      });

      const nextDone = cropDone + (saveRes.ok ? 1 : 0);
      setCropDone(nextDone);

      if (remaining.length === 0) {
        setCropTotal(0);
        setTitle("");
        onToast({
          type: "success",
          text:
            nextDone > 1
              ? `${nextDone} advertisements uploaded and published!`
              : "Advertisement uploaded and published!",
        });
        await loadAds();
      }
    } catch {
      onToast({ type: "error", text: "Error uploading advertisement." });
    } finally {
      setUploading(false);
    }
  }

  async function handleToggleActive(ad: AdItem) {
    const res = await fetch("/api/advertisements", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: ad.id,
        is_active: ad.is_active !== 1,
      }),
    });
    if (res.ok) {
      onToast({
        type: "success",
        text: ad.is_active === 1 ? "Advertisement disabled." : "Advertisement enabled.",
      });
      await loadAds();
    }
  }

  async function handleMoveOrder(idx: number, direction: -1 | 1) {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= ads.length) return;
    const current = ads[idx];
    const swapWith = ads[targetIdx];

    await Promise.all([
      fetch("/api/advertisements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: current.id, sort_order: targetIdx }),
      }),
      fetch("/api/advertisements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: swapWith.id, sort_order: idx }),
      }),
    ]);

    onToast({ type: "success", text: "Display order updated." });
    await loadAds();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this advertisement permanently from Database and Storage?")) {
      return;
    }
    const res = await fetch(`/api/advertisements?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onToast({
        type: "success",
        text: "Advertisement deleted from Database and Storage.",
      });
      await loadAds();
    } else {
      onToast({ type: "error", text: "Failed to delete advertisement." });
    }
  }

  const activeCropFile = cropQueue[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Upload New Advertisement Posters */}
      <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6">
        <span className="inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B5ED7]">
          Home Page Top Slider
        </span>
        <h2 className="mt-1 text-xl font-bold text-[#0F2A78]">
          Advertisement Management
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Upload one or multiple posters. Each poster opens in the 16:10 Slider Crop Editor before saving permanently to Supabase.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
              Poster Title / Label (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Optional poster label"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
            />
          </div>

          <div className="flex items-end">
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B5ED7] px-5 py-3 text-xs font-bold text-white shadow transition hover:bg-[#094DB1] active:scale-95">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>
                {uploading
                  ? "Uploading..."
                  : "Upload & Crop Advertisement(s)"}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesSelected}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Existing Advertisements List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 text-lg font-bold text-[#0F2A78]">
          Uploaded Advertisements ({ads.length})
        </h3>

        {loading ? (
          <p className="text-sm text-slate-500">Loading advertisements...</p>
        ) : ads.length === 0 ? (
          <p className="text-sm text-slate-500">
            No advertisements uploaded yet. Home page slider currently shows NO IMAGE.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {ads.map((ad, idx) => (
              <div
                key={ad.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-white">
                  <img
                    src={ad.image_url}
                    alt={ad.title || `Ad ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ad.is_active === 1
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {ad.is_active === 1 ? "Active in Slider" : "Disabled"}
                      </span>
                      {ad.title && (
                        <p className="mt-1 text-sm font-bold text-[#0F2A78]">
                          {ad.title}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      Order #{idx + 1}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      title="Move earlier"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(idx, 1)}
                      disabled={idx === ads.length - 1}
                      className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      title="Move later"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(ad)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0F2A78] hover:bg-slate-100"
                    >
                      {ad.is_active === 1 ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Disable
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Enable
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(ad.id)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeCropFile && (
        <AdCropModal
          file={activeCropFile}
          label={
            cropTotal > 1
              ? `Crop Advertisement (${cropTotal - cropQueue.length + 1} of ${cropTotal})`
              : "Crop Advertisement for Home Slider"
          }
          onCancel={() => {
            const remaining = cropQueue.slice(1);
            setCropQueue(remaining);
            if (remaining.length === 0) {
              setCropTotal(0);
              if (cropDone > 0) loadAds();
            }
          }}
          onConfirm={handleCropConfirm}
        />
      )}
    </div>
  );
}
