"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCw } from "lucide-react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#F4F7FC] px-4 py-12 text-[#0F2A78]">
      <div className="white-ui-card w-full max-w-md rounded-3xl p-6 text-center sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <h1 className="mt-4 text-xl font-extrabold text-[#0F2A78]">
          Page Temporarily Unavailable
        </h1>
        <p className="mt-1.5 text-sm font-bold text-[#0B5ED7]">
          പേജ് ലോഡ് ചെയ്യുന്നതിൽ ചെറിയ തടസ്സമുണ്ടായി
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Please check your internet connection and tap Try Again or return to Home.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="white-ui-btn-blue inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
          >
            <RotateCw className="h-4 w-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0F2A78] shadow-sm transition hover:bg-blue-50 active:scale-95"
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
