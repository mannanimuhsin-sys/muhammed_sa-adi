import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import ContactPersonCard from "@/components/ContactPersonCard";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoLibraryClient from "@/components/VideoLibraryClient";
import { getDarsInfo, listVideos } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dars (ദർസ്)",
  description:
    "Dars lessons and traditional Islamic educational video sessions by Usthad Muhammad Sa‘adi Valanchery.",
  alternates: { canonical: "/dars" },
};

export default async function DarsPage() {
  const [videos, darsInfo] = await Promise.all([
    listVideos("dars", false),
    getDarsInfo(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="white-ui-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                {darsInfo.logo_url ? (
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                    <img
                      src={darsInfo.logo_url}
                      alt="Dars Logo"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-md">
                    <BookOpen className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0B5ED7]">
                    Educational Dars Library
                  </span>
                  <h1 className="mt-1 text-3xl font-extrabold text-[#0F2A78] sm:text-4xl">
                    Dars (ദർസ്)
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                    Traditional Dars lessons and scholarly study sessions. Watch directly inside this application.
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
          <ContactPersonCard
            heading="Dars Contact Person"
            name={darsInfo.contact_name}
            role={darsInfo.contact_role}
            phone={darsInfo.contact_phone}
          />

          <VideoLibraryClient
            videos={videos}
            emptyMessage="No Dars videos published yet. Dars lessons added through the Admin Panel will appear here."
          />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
