import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Camera,
  PlayCircle,
  Sparkles,
  User,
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
      "Curated high-resolution albums of official portraits, religious programmes, public lectures, and institutional moments.",
    href: "/gallery",
    icon: Camera,
    cta: "Open Gallery",
    badgeClass: "from-[#153A6E] to-[#0B1F3A] text-[#E2C275]",
  },
  {
    number: "02",
    title: "Dars (ദർസ്)",
    subtitle: "Traditional Dars Lessons",
    description:
      "Structured Islamic Dars lessons and classical text studies available to watch directly inside this application.",
    href: "/dars",
    icon: BookOpen,
    cta: "Open Dars",
    badgeClass: "from-[#0D6E6E] to-[#0B1F3A] text-[#E2C275]",
  },
  {
    number: "03",
    title: "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)",
    subtitle: "Institutional Profile & Activities",
    description:
      "Explore the institutional history, objectives, academic programmes, photographs, and educational activities.",
    href: "/hifzul-quran-college",
    icon: Building2,
    cta: "Explore College",
    badgeClass: "from-[#0B1F3A] to-[#0D6E6E] text-[#E2C275]",
  },
  {
    number: "04",
    title: "Class",
    subtitle: "Islamic Classes & Lecture Library",
    description:
      "Complete library of Islamic classes, scholarly discourses, and educational video lectures playable in-app.",
    href: "/class",
    icon: PlayCircle,
    cta: "Open Classes",
    badgeClass: "from-[#153A6E] to-[#0D6E6E] text-[#E2C275]",
  },
] as const;

export default function HomePage() {
  const db = getDb();
  const profile = db
    .prepare("SELECT * FROM site_profile WHERE id = 1")
    .get() as unknown as SiteProfileRow;

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9]">
      <SiteHeader />

      <main className="flex-1">
        {/* Portfolio App Hero Screen */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#071426] via-[#0F2C59] to-[#F1F5F9] pb-8 pt-5 sm:pb-12 sm:pt-8">
          <div className="islamic-pattern pointer-events-none absolute inset-0 opacity-75" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#C8A253]/40 app-gradient-hero p-5 text-white shadow-[0_24px_60px_-15px_rgba(7,20,38,0.6)] sm:p-9 lg:p-12">
              <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                {/* Premium Profile Photo Card */}
                <div className="flex justify-center lg:col-span-5 lg:justify-end">
                  <div className="relative w-full max-w-[270px] sm:max-w-[300px]">
                    <div className="absolute -inset-2.5 rounded-[2.2rem] bg-gradient-to-br from-[#E2C275]/40 via-[#0D6E6E]/30 to-[#153A6E]/40 blur-md" />
                    <div className="relative overflow-hidden rounded-[2rem] border-2 border-[#E2C275]/80 bg-[#0B1F3A] p-2 shadow-2xl">
                      <div className="aspect-[4/5] w-full overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-[#153A6E] to-[#071426]">
                        {profile?.official_photo_url ? (
                          <img
                            src={profile.official_photo_url}
                            alt={
                              profile.full_name_en ||
                              "Muhammad Sa‘adi Valanchery"
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[#E2C275]/75 bg-gradient-to-br from-[#153A6E] to-[#0D6E6E] font-display text-3xl font-bold tracking-widest text-[#E2C275] shadow-xl">
                              MS
                            </div>
                            <p className="mt-5 font-display text-sm font-bold tracking-wider text-[#E2C275]">
                              MUHAMMAD SA‘ADI VALANCHERY
                            </p>
                            <span className="mt-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-300">
                              Official Profile
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scholar Identity & App Actions */}
                <div className="text-center lg:col-span-7 lg:text-left">
                  {/* Scholar Designation Badge */}
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#E2C275]/50 bg-gradient-to-r from-[#C8A253]/20 to-[#0D6E6E]/30 px-4 py-1.5 text-xs font-bold tracking-wide text-[#E2C275] shadow-sm backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {profile?.designation_en ||
                        "Islamic Scholar & Religious Educator"}
                    </span>
                  </div>

                  <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {profile?.full_name_en || "MUHAMMAD SA‘ADI VALANCHERY"}
                  </h1>

                  <p className="mt-2 text-xl font-bold text-[#E2C275] sm:text-2xl">
                    {profile?.full_name_ml || "മുഹമ്മദ് സഅദി വളാഞ്ചേരി"}
                  </p>

                  {/* Highlighted Organizational Position Card */}
                  <div className="mt-5 rounded-2xl border border-[#C8A253]/35 bg-white/10 p-4 text-left shadow-inner backdrop-blur-md">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C8A253] to-[#E2C275] text-[#071426] shadow">
                        <Award className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#E2C275]">
                          Official Position
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-white sm:text-base">
                          {profile?.designation_ml ||
                            "വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ"}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-slate-300">
                          Vice President, Kasaragod District Jamiyyathul Mudarriseen
                        </p>
                      </div>
                    </div>
                  </div>

                  {profile?.short_intro && (
                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base lg:mx-0">
                      {profile.short_intro}
                    </p>
                  )}

                  {/* Large App Action Button */}
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
                    <Link
                      href="/biography"
                      className="app-gradient-btn inline-flex w-full items-center justify-center gap-2.5 rounded-2xl px-7 py-4 text-sm font-bold sm:w-auto"
                    >
                      <User className="h-4 w-4" />
                      <span>Biography (ജീവചരിത്രം)</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Exactly Four Main App Module Cards */}
        <section
          className="mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6 sm:pb-14"
          aria-labelledby="main-sections-heading"
        >
          <div className="mb-6 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div>
              <span className="inline-block rounded-full bg-[#0D6E6E]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#0D6E6E]">
                Portfolio App Sections
              </span>
              <h2
                id="main-sections-heading"
                className="font-display mt-2 text-2xl font-bold text-[#0B1F3A] sm:text-3xl"
              >
                Explore Sections
              </h2>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {MAIN_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              return (
                <div
                  key={sec.href}
                  className="app-card group flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${sec.badgeClass} shadow-lg`}
                      >
                        <Icon className="h-7 w-7" />
                      </div>
                      <span className="rounded-full border border-[#C8A253]/30 bg-[#FBF5E6] px-3 py-1 font-display text-xs font-bold text-[#B88E3A]">
                        {sec.number}
                      </span>
                    </div>

                    <h3 className="font-display mt-5 text-xl font-bold text-[#0B1F3A] sm:text-2xl">
                      {sec.title}
                    </h3>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#0D6E6E]">
                      {sec.subtitle}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {sec.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-2">
                    <Link
                      href={sec.href}
                      className="app-gradient-royal inline-flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-sm font-bold"
                    >
                      <span>{sec.cta}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
