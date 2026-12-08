"use client";

import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";

export interface PublicAdItem {
  id: number;
  image_url: string;
  title: string;
}

export default function AdvertisementSlider({
  ads,
}: {
  ads: PublicAdItem[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ads.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [ads.length]);

  const safeIndex = ads.length > 0 ? index % ads.length : 0;

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border-2 border-white bg-white shadow-[0_14px_34px_rgba(11,94,215,0.16)]">
        {ads.length === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50/70 text-slate-400">
            <ImageOff className="h-9 w-9 text-slate-300" />
            <p className="mt-2 text-sm font-extrabold tracking-[0.2em] text-slate-400">
              NO IMAGE
            </p>
          </div>
        ) : (
          <div
            className="flex h-full w-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {ads.map((ad, idx) => (
              <div key={ad.id} className="h-full w-full shrink-0">
                <img
                  src={ad.image_url}
                  alt={ad.title || "Advertisement Poster"}
                  className="h-full w-full object-cover"
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : undefined}
                  decoding="async"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {ads.length > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-2"
          aria-label="Advertisement slide indicators"
        >
          {ads.map((ad, i) => (
            <span
              key={ad.id}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i === safeIndex
                  ? "w-2.5 bg-[#0B5ED7] shadow-sm"
                  : "w-2.5 bg-slate-300"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
