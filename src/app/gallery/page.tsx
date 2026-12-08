import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Camera } from "lucide-react";
import GalleryClient from "@/components/GalleryClient";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import { getCachedAlbums, getCachedPhotos } from "@/lib/public-data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Official photo gallery of Usthad Muhammad Sa‘adi Valanchery — portraits, religious programmes, public lectures, and institutional events.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const [photos, albums] = await Promise.all([
    getCachedPhotos(),
    getCachedAlbums(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                  <Camera className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B5ED7]">
                    Photo Archive
                  </span>
                  <h1 className="mt-1 text-3xl font-extrabold text-[#0F2A78] sm:text-4xl">
                    Gallery
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                    Official photographs, religious programmes, public lectures, and memorable moments.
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

        <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <GalleryClient photos={photos} albums={albums} />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
