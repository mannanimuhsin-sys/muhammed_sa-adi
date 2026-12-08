import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Building,
  FileText,
  GraduationCap,
  MapPin,
  User,
} from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  getCachedArticles,
  getCachedBiography,
  getCachedInstitutions,
} from "@/lib/public-data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Biography (ജീവചരിത്രം)",
  description:
    "Detailed biography, education, teachers, teaching career, and organizational responsibilities of Usthad Muhammad Sa‘adi Valanchery.",
  alternates: { canonical: "/biography" },
};

export default async function BiographyPage() {
  const [bio, institutions, articles] = await Promise.all([
    getCachedBiography(),
    getCachedInstitutions(),
    getCachedArticles(),
  ]);

  const personalFacts = [
    { label: "Full Name", value: bio?.full_name },
    { label: "Date of Birth", value: bio?.date_of_birth },
    { label: "Birthplace", value: bio?.birthplace },
    { label: "Native Place", value: bio?.native_place },
  ].filter((f) => f.value && f.value.trim().length > 0);

  const detailedSections = [
    { label: "Family Background", value: bio?.family_background, icon: User },
    { label: "General Education", value: bio?.general_education, icon: GraduationCap },
    { label: "Islamic Education", value: bio?.islamic_education, icon: BookOpen },
    { label: "Teachers and Mentors", value: bio?.teachers_mentors, icon: User },
    { label: "Educational Qualifications", value: bio?.qualifications, icon: Award },
    { label: "Teaching Career", value: bio?.teaching_career, icon: Briefcase },
    { label: "Religious Activities", value: bio?.religious_activities, icon: BookOpen },
    {
      label: "Organizational Responsibilities",
      value: bio?.organizational_responsibilities,
      icon: Building,
    },
    { label: "Achievements", value: bio?.achievements, icon: Award },
    { label: "Additional Notes", value: bio?.additional_notes, icon: FileText },
  ].filter((s) => s.value && s.value.trim().length > 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B5ED7]">
                    Scholarly Profile
                  </span>
                  <h1 className="mt-1 text-3xl font-extrabold text-[#0F2A78] sm:text-4xl">
                    Biography (ജീവചരിത്രം)
                  </h1>
                  <p className="mt-1.5 text-sm font-bold text-[#0B5ED7]">
                    MUHAMMAD SA‘ADI VALANCHERY • മുഹമ്മദ് സഅദി വളാഞ്ചേരി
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

        <section className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
          {/* Key Personal Facts */}
          <div className="white-ui-card rounded-3xl p-6">
            <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#0F2A78]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0B5ED7]">
                <MapPin className="h-4 w-4" />
              </span>
              Personal &amp; Official Identity
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {personalFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl border border-slate-100 bg-[#F4F7FC] p-4"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B5ED7]">
                    {fact.label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0F2A78]">
                    {fact.value}
                  </p>
                </div>
              ))}
              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:col-span-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B5ED7]">
                  Official Designation
                </p>
                <p className="mt-1 text-sm font-bold text-[#0F2A78]">
                  Islamic Scholar &amp; Religious Educator • Vice President, Kasaragod District Jamiyyathul Mudarriseen (വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ)
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Biography Sections */}
          {detailedSections.length === 0 ? (
            <div className="white-ui-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
                <BookOpen className="h-7 w-7" />
              </div>
              <p className="mt-4 max-w-md text-sm font-medium text-slate-600">
                Detailed biography sections (education, teachers, teaching career, religious activities, and achievements) can be added anytime via the Admin Panel.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {detailedSections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <article key={sec.label} className="white-ui-card rounded-3xl p-6">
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

          {/* Institutional Responsibilities */}
          {institutions.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl font-extrabold text-[#0F2A78]">
                Institutional &amp; Organizational Roles
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {institutions.map((inst) => (
                  <div key={inst.id} className="white-ui-card rounded-3xl p-5">
                    <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0B5ED7]">
                      {inst.period || "Responsibility"}
                    </span>
                    <h3 className="mt-2 text-lg font-extrabold text-[#0F2A78]">
                      {inst.organization_name}
                    </h3>
                    {inst.role_title && (
                      <p className="mt-0.5 text-sm font-semibold text-slate-700">
                        {inst.role_title}
                      </p>
                    )}
                    {inst.description && (
                      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                        {inst.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Articles */}
          {articles.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl font-extrabold text-[#0F2A78]">
                Articles &amp; Writings
              </h2>
              <div className="space-y-4">
                {articles.map((art) => (
                  <article key={art.id} className="white-ui-card rounded-3xl p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#0B5ED7]">
                        {art.category}
                      </span>
                      {art.published_date && (
                        <span className="text-xs font-medium text-slate-500">
                          {art.published_date}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-xl font-extrabold text-[#0F2A78]">
                      {art.title}
                    </h3>
                    {art.summary && (
                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        {art.summary}
                      </p>
                    )}
                    {art.content && (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {art.content}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
