import type { Metadata } from "next";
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
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B1F3A] py-12 text-white islamic-pattern">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4B46A]">
              Photo Archive
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              Gallery
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Official photographs, religious programmes, public lectures, and memorable moments. Click any photograph to view in full screen or download.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <GalleryClient photos={photos} albums={albums} />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
