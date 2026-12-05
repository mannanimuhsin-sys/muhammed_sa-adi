import type { Metadata } from "next";
import { Award, BookOpen, Briefcase, Building, FileText, GraduationCap, MapPin, User } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Biography (ജീവചരിത്രം)",
  description:
    "Detailed biography, education, teachers, teaching career, and organizational responsibilities of Usthad Muhammad Sa‘adi Valanchery.",
  alternates: { canonical: "/biography" },
};

interface BiographyRow {
  full_name: string;
  date_of_birth: string;
  birthplace: string;
  native_place: string;
  family_background: string;
  general_education: string;
  islamic_education: string;
  teachers_mentors: string;
  qualifications: string;
  teaching_career: string;
  religious_activities: string;
  organizational_responsibilities: string;
  achievements: string;
  additional_notes: string;
}

interface InstitutionalRow {
  id: number;
  organization_name: string;
  role_title: string;
  period: string;
  description: string;
}

interface ArticleRow {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  published_date: string;
}

export default function BiographyPage() {
  const db = getDb();
  const bio = db
    .prepare("SELECT * FROM biography WHERE id = 1")
    .get() as unknown as BiographyRow;

  const institutions = db
    .prepare(
      "SELECT * FROM institutional_info WHERE is_published = 1 ORDER BY id DESC"
    )
    .all() as unknown as InstitutionalRow[];

  const articles = db
    .prepare(
      "SELECT * FROM articles WHERE is_published = 1 ORDER BY created_at DESC, id DESC"
    )
    .all() as unknown as ArticleRow[];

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
    <div className="flex min-h-screen flex-col bg-[#F4F6FA]">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-[#0B1F3A] py-12 text-white islamic-pattern">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4B46A]">
              Scholarly Profile
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              Biography (ജീവചരിത്രം)
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              MUHAMMAD SA‘ADI VALANCHERY • മുഹമ്മദ് സഅദി വളാഞ്ചേരി
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
          {/* Key Personal Facts */}
          <div className="rounded-2xl border border-[#C8A253]/35 bg-[#F8FAFC] p-6 shadow-sm">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#0B1F3A]">
              <MapPin className="h-5 w-5 text-[#C8A253]" />
              Personal &amp; Official Identity
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {personalFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B38B3A]">
                    {fact.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#0B1F3A]">
                    {fact.value}
                  </p>
                </div>
              ))}
              <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B38B3A]">
                  Designation
                </p>
                <p className="mt-1 text-sm font-medium text-[#0B1F3A]">
                  Islamic Scholar &amp; Religious Educator • Vice President, Kasaragod District Jamiyyathul Mudarriseen (വൈസ് പ്രസിഡണ്ട്, കാസർകോഡ് ജില്ലാ ജംഈയ്യത്തുൽ മുദരിസീൻ)
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Biography Sections */}
          {detailedSections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm text-slate-600">
              Detailed biography sections (education, teachers, teaching career, religious activities, and achievements) can be added anytime via the Admin Panel.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {detailedSections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <article
                    key={sec.label}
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

          {/* Institutional Responsibilities */}
          {institutions.length > 0 && (
            <div>
              <h2 className="font-display mb-5 text-2xl font-bold text-[#0B1F3A]">
                Institutional &amp; Organizational Roles
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {institutions.map((inst) => (
                  <div
                    key={inst.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B38B3A]">
                      {inst.period || "Responsibility"}
                    </p>
                    <h3 className="font-display mt-1 text-lg font-bold text-[#0B1F3A]">
                      {inst.organization_name}
                    </h3>
                    {inst.role_title && (
                      <p className="mt-0.5 text-sm font-medium text-slate-700">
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
              <h2 className="font-display mb-5 text-2xl font-bold text-[#0B1F3A]">
                Articles &amp; Writings
              </h2>
              <div className="space-y-4">
                {articles.map((art) => (
                  <article
                    key={art.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#F7F0DF] px-3 py-1 text-xs font-semibold text-[#0B1F3A]">
                        {art.category}
                      </span>
                      {art.published_date && (
                        <span className="text-xs text-slate-500">
                          {art.published_date}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-3 text-xl font-bold text-[#0B1F3A]">
                      {art.title}
                    </h3>
                    {art.summary && (
                      <p className="mt-2 text-sm font-medium text-slate-600">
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
