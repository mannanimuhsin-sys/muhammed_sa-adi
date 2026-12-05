import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpenCheck,
  Building2,
  Camera,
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
    .all()
    .map((r) => ({ ...r })) as unknown as CollegePhotoRow[];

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
    <div className="flex min-h-screen flex-col bg-[#F1F5F9]">
      <SiteHeader />

      <main className="flex-1">
        {/* College Profile Card Header */}
        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#C8A253]/35 app-gradient-hero p-6 text-white shadow-xl sm:p-9">
            <div className="islamic-pattern pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C8A253] to-[#E2C275] text-[#071426] shadow-lg">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E2C275]">
                    Institutional Profile
                  </span>
                  <h1 className="font-display mt-1 text-2xl font-bold sm:text-4xl">
                    {info?.college_name || "Hifzul Quran College"}
                  </h1>
                  <p className="mt-1 text-base font-semibold text-[#E2C275]">
                    ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്
                  </p>
                  {info?.location && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                      <MapPin className="h-3.5 w-3.5 text-[#E2C275]" />
                      {info.location}
                    </p>
                  )}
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

        <section className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
          {/* Institutional Details */}
          {textSections.length === 0 ? (
            <div className="app-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#153A6E] to-[#0D6E6E] text-[#E2C275] shadow-md">
                <Building2 className="h-7 w-7" />
              </div>
              <p className="mt-4 max-w-md text-sm font-medium text-slate-600">
                Institutional details for Hifzul Quran College can be added and updated anytime from the Admin Panel.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {textSections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <article
                    key={sec.key}
                    className="app-card rounded-3xl p-6"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#153A6E] to-[#0D6E6E] text-[#E2C275] shadow-md">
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
            <h2 className="font-display mb-5 text-2xl font-bold text-[#0B1F3A]">
              Photographs
            </h2>
            {photos.length === 0 ? (
              <div className="app-card flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#153A6E] to-[#0D6E6E] text-[#E2C275]">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-600">
                  No institutional photographs uploaded yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="app-card overflow-hidden rounded-3xl"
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
                      <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                        {photo.title}
                      </h3>
                      {photo.description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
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
            <h2 className="font-display mb-5 text-2xl font-bold text-[#0B1F3A]">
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
