"use client";

import { useEffect, useState, useRef } from "react";
import { Check, Crop, Eye, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";

interface AdCropModalProps {
  file: File;
  label?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

// Slider exact aspect ratio: 16:10 (1600 x 1000 output)
const SLIDER_RATIO = 16 / 10;
const OUTPUT_W = 1600;
const OUTPUT_H = 1000;

export default function AdCropModal({
  file,
  label,
  onCancel,
  onConfirm,
}: AdCropModalProps) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );

  // Preview viewport exact 16:10 dimensions
  const viewW = 320;
  const viewH = Math.round(viewW / SLIDER_RATIO); // 200px

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Fit scale so whole poster is visible by default at zoom=1 without clipping text,
  // and user can zoom in up to 3x or slightly out to 0.7x!
  function getContainScale() {
    if (!imgEl) return 1;
    return Math.min(viewW / imgEl.naturalWidth, viewH / imgEl.naturalHeight);
  }

  function getCoverScale() {
    if (!imgEl) return 1;
    return Math.max(viewW / imgEl.naturalWidth, viewH / imgEl.naturalHeight);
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
    setOffset({
      x: dragStartRef.current.ox + dx,
      y: dragStartRef.current.oy + dy,
    });
  }

  function handlePointerUp() {
    setDragging(false);
    dragStartRef.current = null;
  }

  async function renderCroppedBlob(): Promise<Blob | null> {
    if (!imgEl) return null;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_W;
    canvas.height = OUTPUT_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const ratioFactor = OUTPUT_W / viewW;
    const scale = getContainScale() * zoom * ratioFactor;

    // Clean soft white background + subtle blurred poster backdrop so any margin never looks harsh
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, OUTPUT_W, OUTPUT_H);

    ctx.save();
    ctx.filter = "blur(28px) brightness(0.95)";
    const bgScale = getCoverScale() * ratioFactor * 1.08;
    ctx.translate(OUTPUT_W / 2, OUTPUT_H / 2);
    ctx.scale(bgScale, bgScale);
    ctx.globalAlpha = 0.28;
    ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);
    ctx.restore();

    // Draw crisp user-framed image at exact chosen zoom & pan
    ctx.save();
    ctx.translate(
      OUTPUT_W / 2 + offset.x * ratioFactor,
      OUTPUT_H / 2 + offset.y * ratioFactor
    );
    ctx.scale(scale, scale);
    ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);
    ctx.restore();

    return new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.94)
    );
  }

  async function handlePreviewToggle() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      return;
    }
    const blob = await renderCroppedBlob();
    if (blob) {
      setPreviewUrl(URL.createObjectURL(blob));
    }
  }

  async function handleConfirm() {
    setProcessing(true);
    try {
      const blob = await renderCroppedBlob();
      if (!blob) return;
      const baseName = file.name.replace(/\.[^.]+$/, "") || "ad-poster";
      const croppedFile = new File([blob], `${baseName}-ad.jpg`, {
        type: "image/jpeg",
      });
      onConfirm(croppedFile);
    } finally {
      setProcessing(false);
    }
  }

  const containScale = getContainScale();
  const displayScale = containScale * zoom;
  const fillRatio = containScale > 0 ? getCoverScale() / containScale : 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Advertisement Image Crop Editor"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0B5ED7] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Crop className="h-4 w-4" />
            <span className="text-sm font-bold">
              {label || "Advertisement Slider Crop Editor"}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-blue-100 hover:bg-white/15 hover:text-white"
            aria-label="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Detected Original Dimensions & Target Slider Size */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-blue-50/80 px-3.5 py-2 text-[11px] font-semibold text-[#0F2A78]">
            <span>
              Original:{" "}
              {dims ? `${dims.w} × ${dims.h} px` : "Reading size..."}
            </span>
            <span>Slider Frame: 16:10 ({OUTPUT_W}×{OUTPUT_H})</span>
          </div>

          {/* Editor or Live Preview */}
          {previewUrl ? (
            <div className="space-y-2">
              <p className="text-center text-xs font-bold text-[#0B5ED7]">
                Slider Preview (Exact Appearance)
              </p>
              <div className="mx-auto aspect-[16/10] w-full max-w-[320px] overflow-hidden rounded-2xl border-2 border-[#0B5ED7] bg-white shadow-md">
                <img
                  src={previewUrl}
                  alt="Slider preview"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ width: `${viewW}px`, height: `${viewH}px` }}
                className="relative cursor-grab touch-none select-none overflow-hidden rounded-2xl border-2 border-[#0B5ED7] bg-slate-100 shadow-inner active:cursor-grabbing"
              >
                {imgEl && imgSrc && (
                  <>
                    <img
                      src={imgSrc}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-md"
                    />
                    <img
                      src={imgSrc}
                      alt="Adjust advertisement crop"
                      draggable={false}
                      style={{
                        width: `${imgEl.naturalWidth}px`,
                        height: `${imgEl.naturalHeight}px`,
                        maxWidth: "none",
                        transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${displayScale})`,
                      }}
                      className="pointer-events-none absolute left-1/2 top-1/2 origin-center"
                    />
                  </>
                )}
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                Drag with finger/mouse to position poster inside slider frame
              </p>
            </div>
          )}

          {/* Quick Fit / Fill + Zoom Controls */}
          {!previewUrl && (
            <div className="space-y-2.5 rounded-2xl bg-slate-50 p-3">
              <div className="flex items-center gap-3">
                <ZoomOut className="h-4 w-4 shrink-0 text-slate-500" />
                <input
                  type="range"
                  min={0.7}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-[#0B5ED7]"
                  aria-label="Zoom advertisement image"
                />
                <ZoomIn className="h-4 w-4 shrink-0 text-[#0B5ED7]" />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  Fit Full Poster
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(Number(fillRatio.toFixed(2)));
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-[#0B5ED7] hover:bg-blue-100"
                >
                  <Maximize2 className="h-3 w-3" />
                  Fill Frame
                </button>
              </div>
            </div>
          )}

          {/* Preview & Confirm Buttons */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handlePreviewToggle}
              disabled={!imgEl || processing}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" />
              <span>{previewUrl ? "Back to Edit" : "Preview"}</span>
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!imgEl || processing}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0B5ED7] px-4 py-3 text-xs font-bold text-white shadow transition hover:bg-[#094DB1] disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              <span>{processing ? "Uploading..." : "Confirm & Upload"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
