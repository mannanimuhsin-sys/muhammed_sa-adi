import type { Metadata } from "next";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import VideoLibraryClient, {
  type VideoItem,
} from "@/components/VideoLibraryClient";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dars (ദർസ്)",
  description:
    "Dars lessons and traditional Islamic educational video sessions by Usthad Muhammad Sa‘adi Valanchery.",
  alternates: { canonical: "/dars" },
};

export default function DarsPage() {
  const db = getDb();
  const videos = db
    .prepare(
      "SELECT * FROM videos WHERE section = 'dars' AND is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all()
    .map((r) => ({ ...r })) as unknown as VideoItem[];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B1F3A] py-12 text-white islamic-pattern">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4B46A]">
              Educational Dars Library
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              Dars (ദർസ്)
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Traditional Dars lessons and scholarly study sessions. Select any lesson below to watch directly on this page.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <VideoLibraryClient
            videos={videos}
            emptyMessage="No Dars videos published yet. Dars lessons added through the Admin Panel will appear here."
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
