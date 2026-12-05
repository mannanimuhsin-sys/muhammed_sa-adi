import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Camera,
  ChevronRight,
  PlayCircle,
  UserCheck,
} from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

interface SiteProfileRow {
  full_name_en: string;
  full_name_ml: string;
  designation_en: string;
  designation_ml: string;
  short_intro: string;
  official_photo_url: string;
}

const MAIN_SECTIONS = [
  {
    number: "01",
    title: "Gallery",
    subtitle: "Official & Event Photographs",
    description:
      "Browse curated albums of official portraits, religious programmes, public lectures, and institutional moments.",
    href: "/gallery",
    icon: Camera,
  },
  {
    number: "02",
    title: "Dars (ദർസ്)",
    subtitle: "Traditional Dars Lessons",
    description:
      "Structured Islamic Dars sessions and classical text studies available to watch directly inside this portal.",
    href: "/dars",
    icon: BookOpen,
  },
  {
    number: "03",
    title: "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)",
    subtitle: "Institutional Profile & Activities",
    description:
      "Explore the history, objectives, academic programmes, photographs, and activities of the institution.",
    href: "/hifzul-quran-college",
    icon: Building2,
  },
  {
    number: "04",
    title: "Class",
    subtitle: "Islamic Classes & Lecture Library",
    description:
      "Comprehensive library of Islamic classes, scholarly discourses, and educational video lectures.",
    href: "/class",
    icon: PlayCircle,
  },
] as const;

export default function HomePage() {
  const db = getDb();
  const profile = db
    .prepare("SELECT * FROM site_profile WHERE id = 1")
    .get() as unknown as SiteProfileRow;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA]">
      <SiteHeader />

      <main className="flex-1">
        {/* App-Style Hero Wrapper */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#0B1F3A] via-[#0E2747] to-[#F4F6FA] pb-10 pt-6 sm:pb-14 sm:pt-10">
          <div className="islamic-pattern pointer-events-none absolute inset-0 opacity-65" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-3xl border border-[#C8A253]/35 bg-gradient-to-br from-[#0D2342] via-[#0B1F3A] to-[#071529] p-6 text-white shadow-2xl sm:p-10 lg:p-12">
              <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                {/* Official Photograph Card */}
                <div className="flex justify-center lg:col-span-5 lg:justify-end">
                  <div className="relative">
                    <div className="absolute -inset-2.5 rounded-[2rem] border border-[#C8A253]/35 bg-[#C8A253]/5" />
                    <div className="relative h-68 w-60 overflow-hidden rounded-3xl border-2 border-[#C8A253]/75 bg-[#102A43] shadow-2xl sm:h-84 sm:w-72">
                      {profile?.official_photo_url ? (
                        <img
                          src={profile.official_photo_url}
                          alt={
                            profile.full_name_en || "Muhammad Sa‘adi Valanchery"
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#133156] to-[#061326] p-6 text-center">
                          <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[#C8A253]/70 bg-[#0B1F3A] font-display text-3xl font-bold tracking-widest text-[#D4B46A] shadow-inner">
                            MS
                          </div>
                          <p className="mt-5 font-display text-sm font-semibold tracking-wide text-[#D4B46A]">
                            MUHAMMAD SA‘ADI VALANCHERY
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Official Portrait
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Scholar Identity & Introduction */}
                <div className="text-center lg:col-span-7 lg:text-left">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A253]/45 bg-[#C8A253]/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#D4B46A] shadow-sm">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>
                      {profile?.designation_en ||
                        "Islamic Scholar & Religious Educator"}
                    </span>
                  </div>

                  <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {profile?.full_name_en || "MUHAMMAD SA‘ADI VALANCHERY"}
                  </h1>

                  <p className="mt-2.5 text-xl font-semibold text-[#D4B46A] sm:text-2xl">
                    {profile?.full_name_ml || "മുഹമ്മദ് സഅദി വളാഞ്ചേരി"}
                  </p>

                  <div className="mt-4 inline-block rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-left backdrop-blur-sm">
                    <p className="text-sm font-medium text-slate-100 sm:text-base">
                      {profile?.designation_ml ||
                        "വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ"}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">
                      Vice President, Kasaragod District Jamiyyathul Mudarriseen
                    </p>
                  </div>

                  {profile?.short_intro && (
                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:mx-0">
                      {profile.short_intro}
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                    <Link
                      href="/biography"
                      className="inline-flex items-center gap-2.5 rounded-2xl bg-[#C8A253] px-6 py-3.5 text-sm font-bold text-[#0B1F3A] shadow-lg transition hover:bg-[#D4B46A] active:scale-[0.98]"
                    >
                      <span>Biography (ജീവചരിത്രം)</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Exactly Four Main Navigation Sections — App-Style Cards */}
        <section
          className="mx-auto max-w-6xl px-4 pb-16 pt-2 sm:px-6 sm:pb-20"
          aria-labelledby="main-sections-heading"
        >
          <div className="mb-7 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B38B3A]">
                Explore Portal
              </span>
              <h2
                id="main-sections-heading"
                className="font-display mt-1 text-2xl font-bold text-[#0B1F3A] sm:text-3xl"
              >
                Main Sections
              </h2>
            </div>
            <p className="text-xs font-medium text-slate-500">
              Select a module to explore
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {MAIN_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              return (
                <Link
                  key={sec.href}
                  href={sec.href}
                  className="app-card group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 active:scale-[0.99] sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#C8A253]/35 bg-gradient-to-br from-[#0B1F3A] to-[#163459] text-[#D4B46A] shadow-md transition group-hover:from-[#C8A253] group-hover:to-[#D4B46A] group-hover:text-[#0B1F3A]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-[#F4F6FA] px-3 py-1 font-display text-xs font-bold text-slate-400 transition group-hover:bg-[#F7F0DF] group-hover:text-[#B38B3A]">
                      {sec.number}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="font-display text-xl font-bold text-[#0B1F3A] sm:text-2xl">
                      {sec.title}
                    </h3>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#B38B3A]">
                      {sec.subtitle}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {sec.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A] transition group-hover:text-[#B38B3A]">
                      Open Module
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F6FA] text-[#0B1F3A] transition group-hover:bg-[#0B1F3A] group-hover:text-[#D4B46A]">
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
