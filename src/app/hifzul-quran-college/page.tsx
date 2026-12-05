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
import ContactPersonCard from "@/components/ContactPersonCard";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoLibraryClient from "@/components/VideoLibraryClient";
import { getCollegeInfo, listCollegePhotos, listVideos } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)",
  description:
    "Institutional profile, history, objectives, academic programmes, photographs, and videos of Hifzul Quran College.",
  alternates: { canonical: "/hifzul-quran-college" },
};

export default async function HifzulQuranCollegePage() {
  const [info, photos, videos] = await Promise.all([
    getCollegeInfo(),
    listCollegePhotos(false),
    listVideos("college", false),
  ]);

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
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        {/* College Profile Card */}
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B5ED7]">
                    Institutional Profile
                  </span>
                  <h1 className="mt-1 text-2xl font-extrabold text-[#0F2A78] sm:text-4xl">
                    {info?.college_name || "Hifzul Quran College"}
                  </h1>
                  <p className="mt-1 text-base font-bold text-[#0B5ED7]">
                    ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്
                  </p>
                  {info?.location && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0B5ED7]">
                      <MapPin className="h-3.5 w-3.5" />
                      {info.location}
                    </p>
                  )}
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

        <section className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6">
          {/* Contact Person Card */}
          <ContactPersonCard
            heading="College Contact Person"
            name={info?.contact_name}
            role={info?.contact_role}
            phone={info?.contact_phone}
          />

          {/* Institutional Details */}
          {textSections.length === 0 ? (
            <div className="white-ui-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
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
                  <article key={sec.key} className="white-ui-card rounded-3xl p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-lg font-extrabold text-[#0F2A78]">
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
            <h2 className="mb-5 text-2xl font-extrabold text-[#0F2A78]">
              Photographs
            </h2>
            {photos.length === 0 ? (
              <div className="white-ui-card flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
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
                    className="white-ui-card overflow-hidden rounded-3xl"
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
                      <h3 className="text-base font-extrabold text-[#0F2A78]">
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
            <h2 className="mb-5 text-2xl font-extrabold text-[#0F2A78]">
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
