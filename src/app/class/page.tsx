import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PlayCircle } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import VideoLibraryClient, {
  type VideoItem,
} from "@/components/VideoLibraryClient";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Class — Islamic Classes & Lectures",
  description:
    "Watch Islamic classes, lectures, and educational discourses by Usthad Muhammad Sa‘adi Valanchery directly inside the official website.",
  alternates: { canonical: "/class" },
};

export default function ClassPage() {
  const db = getDb();
  const videos = db
    .prepare(
      "SELECT * FROM videos WHERE section = 'class' AND is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all()
    .map((r) => ({ ...r })) as unknown as VideoItem[];

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9]">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#C8A253]/35 app-gradient-hero p-6 text-white shadow-xl sm:p-9">
            <div className="islamic-pattern pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C8A253] to-[#E2C275] text-[#071426] shadow-lg">
                  <PlayCircle className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E2C275]">
                    Islamic Video Library
                  </span>
                  <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
                    Class
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-200">
                    Official Islamic classes, lectures, and scholarly talks. Tap any class card to play directly inside this app.
                  </p>
                </div>
              </div>
              <Link
                href="/"
                className="inline-flex w-fit items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-[#C8A253] hover:text-[#071426] active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Home</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <VideoLibraryClient
            videos={videos}
            emptyMessage="No class videos published yet. Classes added via the Admin Panel will appear here automatically."
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
