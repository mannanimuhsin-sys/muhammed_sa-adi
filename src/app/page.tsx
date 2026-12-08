import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Camera,
  PlayCircle,
  User,
} from "lucide-react";
import AdvertisementSlider from "@/components/AdvertisementSlider";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter, { getSocialButtonConfig } from "@/components/SiteFooter";
import {
  getCachedAdvertisements,
  getCachedInstitutions,
  getCachedSiteProfile,
  getCachedSocialLinks,
} from "@/lib/public-data";

export const revalidate = 300;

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

export default async function HomePage() {
  const [profile, ads, socialLinks, institutions] = await Promise.all([
    getCachedSiteProfile(),
    getCachedAdvertisements(),
    getCachedSocialLinks(),
    getCachedInstitutions(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        {/* Top Blue Curve Backdrop + Overlapping Advertisement Slider */}
        <section className="relative pb-4 pt-3">
          <div className="white-ui-header-bg pointer-events-none absolute inset-x-0 top-0 h-28 sm:h-36" />
          <div className="relative mx-auto max-w-2xl px-4 sm:px-6">
            <AdvertisementSlider
              ads={ads.map((a) => ({
                id: a.id,
                image_url: a.image_url,
                title: a.title,
              }))}
            />
          </div>
        </section>

        {/* White Rounded Profile Card & Position Pill Cards (Image 2 Model) */}
        <section className="mx-auto max-w-2xl space-y-3.5 px-4 py-3 sm:px-6">
          {/* Main Profile Card */}
          <div className="white-ui-card rounded-3xl p-4 sm:p-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-blue-50 shadow-sm sm:h-28 sm:w-28">
                {profile?.official_photo_url ? (
                  <img
                    src={profile.official_photo_url}
                    alt={profile.full_name_en || "Muhammad Sa‘adi Valanchery"}
                    className="h-full w-full object-cover"
                    decoding="async"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-2xl font-extrabold text-white">
                    MS
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-extrabold leading-tight text-[#0F2A78] sm:text-2xl">
                  {profile?.full_name_en || "Muhammad Sa‘adi Valanchery"}
                </h1>
                <p className="mt-1 text-sm font-bold text-[#0B5ED7] sm:text-base">
                  {profile?.full_name_ml || "മുഹമ്മദ് സഅദി വളാഞ്ചേരി"}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                  {profile?.designation_en ||
                    "Islamic Scholar & Religious Educator"}
                </p>
              </div>
            </div>

            {profile?.short_intro && (
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {profile.short_intro}
              </p>
            )}
          </div>

          {/* Designation / Position Pill Cards */}
          <div className="white-ui-pill flex items-center gap-3.5 rounded-2xl px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F2A78]">
              <Award className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold leading-snug text-[#0F2A78] sm:text-sm">
              {profile?.designation_ml ||
                "വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ"}
              <span className="mt-0.5 block text-[11px] font-medium text-slate-500">
                Vice President, Kasaragod District Jamiyyathul Mudarriseen
              </span>
            </p>
          </div>

          <div className="white-ui-pill flex items-center gap-3.5 rounded-2xl px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F2A78]">
              <Building2 className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold text-[#0F2A78] sm:text-sm">
              Islamic Scholar &amp; Religious Educator
            </p>
          </div>

          {institutions.map((inst) => (
            <div
              key={inst.id}
              className="white-ui-pill flex items-center gap-3.5 rounded-2xl px-4 py-3.5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F2A78]">
                <BookOpen className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-[#0F2A78] sm:text-sm">
                {inst.role_title
                  ? `${inst.role_title} — ${inst.organization_name}`
                  : inst.organization_name}
              </p>
            </div>
          ))}

          {/* Biography Action Button */}
          <div className="pt-1">
            <Link
              href="/biography"
              prefetch={true}
              className="white-ui-btn-blue flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-bold"
            >
              <User className="h-4 w-4" />
              <span>Biography (ജീവചരിത്രം)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Social Media Buttons (when configured in Admin Panel) */}
          {socialLinks.length > 0 && (
            <div className="white-ui-card rounded-3xl p-4">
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
        </section>

        {/* Exactly Four Main Navigation Sections */}
        <section
          className="mx-auto max-w-4xl px-4 pb-8 pt-5 sm:px-6"
          aria-labelledby="main-sections-heading"
        >
          <h2
            id="main-sections-heading"
            className="mb-4 text-center text-base font-extrabold uppercase tracking-wider text-[#0F2A78] sm:text-lg"
          >
            Explore Sections
          </h2>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {MAIN_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              return (
                <Link
                  key={sec.href}
                  href={sec.href}
                  prefetch={true}
                  className="white-ui-card group flex items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 active:scale-[0.98]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#0B5ED7]">
                        {sec.number} • {sec.subtitle}
                      </span>
                      <h3 className="mt-0.5 text-sm font-extrabold text-[#0F2A78] sm:text-base">
                        {sec.title}
                      </h3>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0B5ED7] transition group-hover:bg-[#0B5ED7] group-hover:text-white">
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
