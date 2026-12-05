"use client";

import { useState } from "react";
import { CheckCircle2, AlertTriangle, Upload, Loader2 } from "lucide-react";

export interface ToastMessage {
  type: "success" | "error";
  text: string;
}

export function ToastBanner({
  toast,
  onClear,
}: {
  toast: ToastMessage | null;
  onClear: () => void;
}) {
  if (!toast) return null;
  return (
    <div
      className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${
        toast.type === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-red-200 bg-red-50 text-red-900"
      }`}
    >
      <div className="flex items-center gap-2">
        {toast.type === "success" ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
        )}
        <span>{toast.text}</span>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-semibold opacity-70 hover:opacity-100"
      >
        Dismiss
      </button>
    </div>
  );
}

export function ImageUploadControl({
  label,
  currentUrl,
  onUploaded,
  onError,
}: {
  label: string;
  currentUrl?: string;
  onUploaded: (url: string) => void;
  onError: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        onError(data.error || "Image upload failed.");
      } else {
        onUploaded(data.url);
      }
    } catch {
      onError("Network error while uploading image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#0B1F3A]">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#C8A253]/60 bg-[#F7F0DF]/40 px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition hover:bg-[#F7F0DF]">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4 text-[#B38B3A]" />
          )}
          <span>{uploading ? "Uploading..." : "Choose Image File"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        {currentUrl && (
          <img
            src={currentUrl}
            alt="Preview"
            className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
          />
        )}
      </div>
    </div>
  );
}
