import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Building2,
  Camera,
  PlayCircle,
  ShieldCheck,
  User,
} from "lucide-react";
import SiteFooter, { getSocialButtonConfig } from "@/components/SiteFooter";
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

interface SocialLinkRow {
  id: number;
  platform: string;
  label: string;
  url: string;
}

interface InstitutionRow {
  id: number;
  organization_name: string;
  role_title: string;
}

const MAIN_SECTIONS = [
  {
    number: "01",
    title: "Gallery",
    subtitle: "Official & Event Photographs",
    href: "/gallery",
    icon: Camera,
  },
  {
    number: "02",
    title: "Dars (ദർസ്)",
    subtitle: "Traditional Dars Lessons",
    href: "/dars",
    icon: BookOpen,
  },
  {
    number: "03",
    title: "Hifzul Quran College (ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്)",
    subtitle: "Institutional Profile & Activities",
    href: "/hifzul-quran-college",
    icon: Building2,
  },
  {
    number: "04",
    title: "Class",
    subtitle: "Islamic Classes & Lecture Library",
    href: "/class",
    icon: PlayCircle,
  },
] as const;

export default function HomePage() {
  const db = getDb();
  const profile = db
    .prepare("SELECT * FROM site_profile WHERE id = 1")
    .get() as unknown as SiteProfileRow;

  const socialLinks = db
    .prepare(
      "SELECT id, platform, label, url FROM social_links WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    )
    .all()
    .map((r) => ({ ...r })) as unknown as SocialLinkRow[];

  const institutions = db
    .prepare(
      "SELECT id, organization_name, role_title FROM institutional_info WHERE is_published = 1 ORDER BY id DESC"
    )
    .all()
    .map((r) => ({ ...r })) as unknown as InstitutionRow[];

  return (
    <div className="ref-bg-gradient flex min-h-screen flex-col text-white">
      <SiteHeader />

      <main className="flex-1">
        {/* Reference Hero Layout */}
        <section className="mx-auto max-w-xl px-4 pb-8 pt-8 text-center sm:px-6 sm:pt-10">
          {/* Circular Profile Frame with Gradient Ring & Active Green Dot */}
          <div className="relative mx-auto inline-block">
            <div className="h-32 w-32 rounded-full bg-gradient-to-tr from-[#E2C275] via-[#10B981] to-[#38BDF8] p-[3px] shadow-2xl sm:h-36 sm:w-36">
              <div className="h-full w-full overflow-hidden rounded-full bg-[#071B26]">
                {profile?.official_photo_url ? (
                  <img
                    src={profile.official_photo_url}
                    alt={profile.full_name_en || "Muhammad Sa‘adi Valanchery"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#0F353B] to-[#061522] text-3xl font-extrabold tracking-wider text-[#6EE7B7]">
                    MS
                  </div>
                )}
              </div>
            </div>
            <span
              className="absolute bottom-1.5 right-1.5 h-5 w-5 rounded-full border-[3px] border-[#071C26] bg-[#22C55E] shadow"
              aria-hidden="true"
            />
          </div>

          {/* Official Profile Badge */}
          <div className="mt-5 flex justify-center">
            <span className="ref-glass-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-100">
              <BadgeCheck className="h-4 w-4 text-[#34D399]" />
              <span>Official Scholar Profile</span>
            </span>
          </div>

          {/* Bold Profile Name + Malayalam Name + Green Highlight Designation */}
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {profile?.full_name_en || "Muhammad Sa‘adi Valanchery"}
          </h1>

          <p className="mt-1.5 text-xl font-bold text-[#6EE7B7] sm:text-2xl">
            {profile?.full_name_ml || "മുഹമ്മദ് സഅദി വളാഞ്ചേരി"}
          </p>

          <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#34D399] sm:text-sm">
            {profile?.designation_en || "ISLAMIC SCHOLAR & RELIGIOUS EDUCATOR"}
          </p>

          {profile?.short_intro && (
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              {profile.short_intro}
            </p>
          )}

          {/* Social Media Buttons Glass Box (when configured in Admin Panel) */}
          {socialLinks.length > 0 && (
            <div className="ref-glass-card mt-6 rounded-3xl p-4">
              <div className="grid grid-cols-2 gap-3">
                {socialLinks.map((link, idx) => {
                  const cfg = getSocialButtonConfig(link.platform);
                  const Icon = cfg.icon;
                  const isLastOdd =
                    socialLinks.length % 2 === 1 &&
                    idx === socialLinks.length - 1;
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition active:scale-95 ${
                        cfg.className
                      } ${isLastOdd ? "col-span-2" : ""}`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {link.label || link.platform}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Biography Action Button */}
          <div className="mt-5 flex justify-center">
            <Link
              href="/biography"
              className="ref-btn-emerald inline-flex w-full max-w-xs items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-bold"
            >
              <User className="h-4 w-4" />
              <span>Biography (ജീവചരിത്രം)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Qualification & Position Badges with Icons (Reference Pill Badges) */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className="ref-glass-badge inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-100">
              <Award className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
              <span>
                {profile?.designation_ml ||
                  "വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ"}
              </span>
            </span>

            <span className="ref-glass-badge inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-100">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
              <span>Vice President, Kasaragod District Jamiyyathul Mudarriseen</span>
            </span>

            <span className="ref-glass-badge inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-100">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
              <span>Islamic Scholar &amp; Religious Educator</span>
            </span>

            {institutions.map((inst) => (
              <span
                key={inst.id}
                className="ref-glass-badge inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-100"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
                <span>
                  {inst.role_title
                    ? `${inst.role_title} — ${inst.organization_name}`
                    : inst.organization_name}
                </span>
              </span>
            ))}
          </div>
        </section>

        {/* Exactly Four Main Navigation Sections in Reference Glass Cards */}
        <section
          className="mx-auto max-w-4xl px-4 pb-10 pt-2 sm:px-6"
          aria-labelledby="main-sections-heading"
        >
          <div className="mb-5 text-center">
            <h2
              id="main-sections-heading"
              className="text-lg font-bold tracking-wide text-[#6EE7B7] sm:text-xl"
            >
              Explore Sections
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {MAIN_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              return (
                <Link
                  key={sec.href}
                  href={sec.href}
                  className="ref-glass-card group flex items-center justify-between gap-4 rounded-2xl p-5 active:scale-[0.98]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0F9D68] text-white shadow-md transition group-hover:bg-[#10B981]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#6EE7B7]">
                        {sec.number} • {sec.subtitle}
                      </span>
                      <h3 className="mt-0.5 text-base font-bold text-white sm:text-lg">
                        {sec.title}
                      </h3>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#6EE7B7] transition group-hover:bg-[#10B981] group-hover:text-white">
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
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
