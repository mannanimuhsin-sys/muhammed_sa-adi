import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Camera } from "lucide-react";
import GalleryClient, {
  type GalleryAlbumItem,
  type GalleryPhotoItem,
} from "@/components/GalleryClient";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Official photo gallery of Usthad Muhammad Sa‘adi Valanchery — portraits, religious programmes, public lectures, and institutional events.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  const db = getDb();
  const photos = db
    .prepare(
      `SELECT p.*, a.title AS album_title
       FROM gallery_photos p
       LEFT JOIN gallery_albums a ON p.album_id = a.id
       WHERE p.is_published = 1
       ORDER BY p.created_at DESC, p.id DESC`
    )
    .all()
    .map((r) => ({ ...r })) as unknown as GalleryPhotoItem[];

  const albums = db
    .prepare("SELECT * FROM gallery_albums ORDER BY created_at DESC, id DESC")
    .all()
    .map((r) => ({ ...r })) as unknown as GalleryAlbumItem[];

  return (
    <div className="ref-bg-gradient flex min-h-screen flex-col text-white">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="ref-glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#0F9D68] text-white shadow-lg">
                  <Camera className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6EE7B7]">
                    Photo Archive
                  </span>
                  <h1 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">
                    Gallery
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                    Official photographs, religious programmes, public lectures, and memorable moments.
                  </p>
                </div>
              </div>
              <Link
                href="/"
                className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#10B981] active:scale-95"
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
