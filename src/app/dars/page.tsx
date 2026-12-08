import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  MapPin,
  Sparkles,
} from "lucide-react";
import ContactPersonCard from "@/components/ContactPersonCard";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoLibraryClient from "@/components/VideoLibraryClient";
import { getCachedDarsInfo, getCachedVideos } from "@/lib/public-data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Dars (ദർസ്) — ഇർഷാദ് ത്വലബ ദർസ്",
  description:
    "ഇർഷാദ് ത്വലബ ദർസ്, നെല്ലിക്കുന്ന്, കാസർഗോഡ് — സവിശേഷതകൾ, അഡ്മിഷൻ വിവരങ്ങൾ, ദർസ് ക്ലാസുകൾ.",
  alternates: { canonical: "/dars" },
};

export default async function DarsPage() {
  const [videos, darsInfo] = await Promise.all([
    getCachedVideos("dars"),
    getCachedDarsInfo(),
  ]);

  const featureLines = (darsInfo.features_text || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\d+[\.\)]\s*/, "").trim())
    .filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        {/* Dars Profile Header Card */}
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="flex items-start gap-4">
                {darsInfo.logo_url ? (
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md sm:h-20 sm:w-20">
                    <img
                      src={darsInfo.logo_url}
                      alt={darsInfo.dars_name || "Dars Logo"}
                      className="h-full w-full object-cover"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                    <BookOpen className="h-7 w-7" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0B5ED7]">
                      Dars (ദർസ്)
                    </span>
                    {darsInfo.admission_status && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-extrabold text-emerald-700">
                        <Sparkles className="h-3 w-3" />
                        {darsInfo.admission_status}
                      </span>
                    )}
                  </div>

                  <h1 className="mt-1.5 text-2xl font-extrabold text-[#0F2A78] sm:text-4xl">
                    {darsInfo.dars_name || "ഇർഷാദ് ത്വലബ ദർസ്"}
                  </h1>

                  {darsInfo.location && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B5ED7]">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>{darsInfo.location}</span>
                    </p>
                  )}

                  {darsInfo.organization_name && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider text-[#0F2A78]">
                      <Award className="h-3.5 w-3.5 text-[#0B5ED7]" />
                      <span>{darsInfo.organization_name}</span>
                    </p>
                  )}
                </div>
              </div>

              <Link
                href="/"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs font-bold text-[#0B5ED7] transition hover:bg-[#0B5ED7] hover:text-white active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Home</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-8 px-4 py-7 sm:px-6">
          {/* Optional Dars Poster / Featured Image */}
          {darsInfo.banner_url && (
            <div className="white-ui-card overflow-hidden rounded-3xl p-2">
              <img
                src={darsInfo.banner_url}
                alt={darsInfo.dars_name || "Irshadu Twalaba Dars"}
                className="w-full rounded-2xl object-cover"
                decoding="async"
              />
            </div>
          )}

          {/* സവിശേഷതകൾ (Dars Highlights / Features Card) */}
          {featureLines.length > 0 && (
            <div className="white-ui-card rounded-3xl p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-sm">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0F2A78] sm:text-2xl">
                      സവിശേഷതകൾ
                    </h2>
                    <p className="text-xs font-semibold text-[#0B5ED7]">
                      Academic &amp; Educational Highlights
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {featureLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-[#F4F7FC] p-3.5 sm:p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0B5ED7] text-xs font-extrabold text-white shadow-sm">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <p className="pt-0.5 text-sm font-semibold leading-relaxed text-[#0F2A78]">
                      {line}
                    </p>
                  </div>
                ))}
              </div>

              {darsInfo.organization_name && (
                <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#0B5ED7] to-[#2563EB] px-4 py-3 text-center text-xs font-extrabold tracking-[0.14em] text-white shadow-sm">
                  {darsInfo.organization_name}
                </div>
              )}
            </div>
          )}

          {/* Dars Contact Person (WhatsApp & Call Buttons) */}
          <ContactPersonCard
            heading="Dars Contact Person"
            name={darsInfo.contact_name}
            role={darsInfo.contact_role}
            phone={darsInfo.contact_phone}
          />

          {/* Dars Video Library */}
          <div>
            <h2 className="mb-4 text-xl font-extrabold text-[#0F2A78] sm:text-2xl">
              Dars Video Lessons
            </h2>
            <VideoLibraryClient
              videos={videos}
              emptyMessage="No Dars videos published yet. Dars lessons added through the Admin Panel will appear here."
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
