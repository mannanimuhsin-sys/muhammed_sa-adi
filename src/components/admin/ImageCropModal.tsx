"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Crop, RotateCw, X, ZoomIn } from "lucide-react";

export type CropPreset = "1:1" | "4:3" | "16:9" | "free";

interface ImageCropModalProps {
  file: File;
  defaultPreset?: CropPreset;
  circleGuide?: boolean;
  label?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

const PRESETS: Array<{ id: CropPreset; label: string; ratio: number | null }> = [
  { id: "1:1", label: "1:1 Profile", ratio: 1 },
  { id: "4:3", label: "4:3 Gallery", ratio: 4 / 3 },
  { id: "16:9", label: "16:9 Wide", ratio: 16 / 9 },
  { id: "free", label: "Original", ratio: null },
];

export default function ImageCropModal({
  file,
  defaultPreset = "4:3",
  circleGuide = false,
  label,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgSrc, setImgSrc] = useState<string>("");
  const [preset, setPreset] = useState<CropPreset>(defaultPreset);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setOffset({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const activePresetObj = PRESETS.find((p) => p.id === preset) || PRESETS[1];

  const boxRatio = (() => {
    if (activePresetObj.ratio) return activePresetObj.ratio;
    if (!imgEl) return 4 / 3;
    const rotated = rotation % 180 !== 0;
    const w = rotated ? imgEl.naturalHeight : imgEl.naturalWidth;
    const h = rotated ? imgEl.naturalWidth : imgEl.naturalHeight;
    return w / Math.max(1, h);
  })();

  // Compute viewport preview dimensions (fits comfortably on mobile & desktop)
  const viewportWidth = 300;
  const viewportHeight = Math.min(340, Math.max(170, Math.round(viewportWidth / boxRatio)));
  const finalWidth = Math.round(viewportHeight * boxRatio);

  function getBaseScale() {
    if (!imgEl) return 1;
    const rotated = rotation % 180 !== 0;
    const nw = rotated ? imgEl.naturalHeight : imgEl.naturalWidth;
    const nh = rotated ? imgEl.naturalWidth : imgEl.naturalHeight;
    return Math.max(finalWidth / nw, viewportHeight / nh);
  }

  function clampOffset(nx: number, ny: number, z = zoom) {
    if (!imgEl) return { x: 0, y: 0 };
    const rotated = rotation % 180 !== 0;
    const nw = rotated ? imgEl.naturalHeight : imgEl.naturalWidth;
    const nh = rotated ? imgEl.naturalWidth : imgEl.naturalHeight;
    const scale = getBaseScale() * z;
    const dispW = nw * scale;
    const dispH = nh * scale;
    const maxX = Math.max(0, (dispW - finalWidth) / 2);
    const maxY = Math.max(0, (dispH - viewportHeight) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.ox + dx, dragStartRef.current.oy + dy));
  }

  function handlePointerUp() {
    setDragging(false);
    dragStartRef.current = null;
  }

  async function handleCropConfirm() {
    if (!imgEl) return;
    setProcessing(true);

    try {
      const targetW = Math.min(1600, Math.round(finalWidth * 3.5));
      const targetH = Math.round(targetW / boxRatio);

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        onConfirm(file);
        return;
      }

      const ratioFactor = targetW / finalWidth;
      const scale = getBaseScale() * zoom * ratioFactor;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, targetW, targetH);

      ctx.save();
      ctx.translate(
        targetW / 2 + offset.x * ratioFactor,
        targetH / 2 + offset.y * ratioFactor
      );
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.drawImage(
        imgEl,
        -imgEl.naturalWidth / 2,
        -imgEl.naturalHeight / 2
      );
      ctx.restore();

      const outputMime =
        file.type === "image/png" ? "image/png" : "image/jpeg";
      const ext = outputMime === "image/png" ? ".png" : ".jpg";

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputMime, 0.92)
      );

      if (!blob) {
        onConfirm(file);
        return;
      }

      const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
      const croppedFile = new File([blob], `${baseName}-cropped${ext}`, {
        type: outputMime,
      });
      onConfirm(croppedFile);
    } finally {
      setProcessing(false);
    }
  }

  const baseScale = getBaseScale();
  const displayScale = baseScale * zoom;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Crop Image"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white text-[#0B1F3A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-[#071426] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Crop className="h-4 w-4 text-[#E2C275]" />
            <span className="text-sm font-bold">
              {label || "Crop Photograph"}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Cancel crop"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Aspect Ratio Presets */}
          <div className="grid grid-cols-4 gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPreset(p.id);
                  setOffset({ x: 0, y: 0 });
                }}
                className={`rounded-xl px-2 py-2 text-[11px] font-bold transition ${
                  preset === p.id
                    ? "bg-[#0B1F3A] text-[#E2C275] shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Interactive Crop Viewport */}
          <div className="flex flex-col items-center">
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ width: `${finalWidth}px`, height: `${viewportHeight}px` }}
              className="relative cursor-grab touch-none select-none overflow-hidden rounded-2xl border-2 border-[#0F9D68] bg-slate-900 shadow-inner active:cursor-grabbing"
            >
              {imgEl && imgSrc && (
                <img
                  src={imgSrc}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    width: `${imgEl.naturalWidth}px`,
                    height: `${imgEl.naturalHeight}px`,
                    maxWidth: "none",
                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${displayScale})`,
                  }}
                  className="pointer-events-none absolute left-1/2 top-1/2 origin-center"
                />
              )}

              {/* Rule of thirds / circle guide */}
              {circleGuide && preset === "1:1" ? (
                <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-white/80 shadow-[0_0_0_999px_rgba(0,0,0,0.45)]" />
              ) : (
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <div className="border-b border-r border-white/25" />
                  <div className="border-b border-r border-white/25" />
                  <div className="border-b border-white/25" />
                  <div className="border-b border-r border-white/25" />
                  <div className="border-b border-r border-white/25" />
                  <div className="border-b border-white/25" />
                  <div className="border-r border-white/25" />
                  <div className="border-r border-white/25" />
                  <div />
                </div>
              )}
            </div>
            <p className="mt-2 text-[11px] font-medium text-slate-500">
              Drag image to adjust framing
            </p>
          </div>

          {/* Zoom & Rotate Controls */}
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3.5 py-2.5">
            <ZoomIn className="h-4 w-4 shrink-0 text-[#0F9D68]" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => {
                const nextZoom = Number(e.target.value);
                setZoom(nextZoom);
                setOffset(clampOffset(offset.x, offset.y, nextZoom));
              }}
              className="w-full accent-[#0F9D68]"
              aria-label="Zoom"
            />
            <button
              type="button"
              onClick={() => {
                setRotation((r) => (r + 90) % 360);
                setOffset({ x: 0, y: 0 });
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100"
              title="Rotate 90 degrees"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>90°</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onConfirm(file)}
              disabled={processing}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Use Original
            </button>
            <button
              type="button"
              onClick={handleCropConfirm}
              disabled={processing || !imgEl}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F9D68] px-4 py-3 text-xs font-bold text-white shadow transition hover:bg-[#0C8256] disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              <span>{processing ? "Cropping..." : "Crop & Upload"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
