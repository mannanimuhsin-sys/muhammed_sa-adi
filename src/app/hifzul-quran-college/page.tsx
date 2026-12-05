import type { Metadata } from "next";
import {
  BookOpenCheck,
  Building2,
  Compass,
  GraduationCap,
  History,
  MapPin,
  Phone,
} from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import VideoLibraryClient, {
  type VideoItem,
} from "@/components/VideoLibraryClient";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)",
  description:
    "Institutional profile, history, objectives, academic programmes, photographs, and videos of Hifzul Quran College.",
  alternates: { canonical: "/hifzul-quran-college" },
};

interface CollegeInfoRow {
  college_name: string;
  location: string;
  introduction: string;
  history: string;
  objectives: string;
  educational_activities: string;
  academic_programmes: string;
  contact_info: string;
}

interface CollegePhotoRow {
  id: number;
  title: string;
  description: string;
  image_url: string;
}

export default function HifzulQuranCollegePage() {
  const db = getDb();
  const info = db
    .prepare("SELECT * FROM college_info WHERE id = 1")
    .get() as unknown as CollegeInfoRow;

  const photos = db
    .prepare(
      "SELECT id, title, description, image_url FROM college_photos WHERE is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all() as unknown as CollegePhotoRow[];

  const videos = db
    .prepare(
      "SELECT * FROM videos WHERE section = 'college' AND is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all()
    .map((r) => ({ ...r })) as unknown as VideoItem[];

  const textSections = [
    { key: "introduction", label: "Introduction (ആമുഖം)", value: info?.introduction, icon: Building2 },
    { key: "history", label: "Institutional History (സ്ഥാപന ചരിത്രം)", value: info?.history, icon: History },
    { key: "objectives", label: "Objectives (ലക്ഷ്യങ്ങൾ)", value: info?.objectives, icon: Compass },
    {
      key: "educational_activities",
      label: "Educational Activities (വിദ്യാഭ്യാസ പ്രവർത്തനങ്ങൾ)",
      value: info?.educational_activities,
      icon: BookOpenCheck,
    },
    {
      key: "academic_programmes",
      label: "Academic Programmes (അക്കാദമിക് പ്രോഗ്രാമുകൾ)",
      value: info?.academic_programmes,
      icon: GraduationCap,
    },
    { key: "contact_info", label: "Contact Information (ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ)", value: info?.contact_info, icon: Phone },
  ].filter((sec) => sec.value && sec.value.trim().length > 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA]">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B1F3A] py-12 text-white islamic-pattern">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4B46A]">
              Institutional Profile
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              {info?.college_name || "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)"}
            </h1>
            {info?.location && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-300">
                <MapPin className="h-4 w-4 text-[#D4B46A]" />
                {info.location}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
          {textSections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-600">
                Institutional details for Hifzul Quran College can be added and updated anytime from the Admin Panel.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {textSections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <article
                    key={sec.key}
                    className="app-card rounded-3xl p-6"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4B46A]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                        {sec.label}
                      </h2>
                    </div>
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {sec.value}
                    </p>
                  </article>
                );
              })}
            </div>
          )}

          {/* Institutional Photographs */}
          <div>
            <h2 className="font-display mb-6 text-2xl font-bold text-[#0B1F3A]">
              Photographs
            </h2>
            {photos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                No institutional photographs uploaded yet.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <img
                        src={photo.image_url}
                        alt={photo.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-base font-semibold text-[#0B1F3A]">
                        {photo.title}
                      </h3>
                      {photo.description && (
                        <p className="mt-1 text-xs text-slate-600">
                          {photo.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Relevant Videos */}
          <div>
            <h2 className="font-display mb-6 text-2xl font-bold text-[#0B1F3A]">
              Relevant Videos
            </h2>
            <VideoLibraryClient
              videos={videos}
              emptyMessage="No institutional videos added yet."
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
