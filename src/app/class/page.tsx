import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PlayCircle, GraduationCap } from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoLibraryClient from "@/components/VideoLibraryClient";
import { listVideos } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Class — Islamic Classes & Lectures",
  description:
    "Watch Islamic classes, lectures, and educational discourses by Usthad Muhammad Sa‘adi Valanchery directly inside the official website.",
  alternates: { canonical: "/class" },
};

export default async function ClassPage() {
  const videos = await listVideos("class", false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                  <PlayCircle className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B5ED7]">
                    Islamic Video Library
                  </span>
                  <h1 className="mt-1 text-3xl font-extrabold text-[#0F2A78] sm:text-4xl">
                    Class
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                    Official Islamic classes, lectures, and scholarly talks. Tap any class card to play directly inside this app.
                  </p>
                </div>
              </div>
              <Link
                href="/"
                className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs font-bold text-[#0B5ED7] transition hover:bg-[#0B5ED7] hover:text-white active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Home</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card relative overflow-hidden rounded-3xl border border-blue-100 p-5 shadow-sm sm:p-6">
            <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-blue-50" />
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                <GraduationCap className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-extrabold tracking-wide text-[#0F2A78] sm:text-xl">
                  EXAM PORTAL
                </h2>
                <span className="mt-1.5 inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-extrabold tracking-[0.16em] text-amber-700">
                  COMING SOON
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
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
