import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  GraduationCap,
  Languages,
  Monitor,
  Library,
  Mic,
  School,
  BookOpen,
} from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";
import VideoLibraryClient from "@/components/VideoLibraryClient";
import {
  getCachedCollegeInfo,
  getCachedCollegePhotos,
  getCachedVideos,
} from "@/lib/public-data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "അൽ നൂർ ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്",
  description:
    "അൽ നൂർ ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്, നെല്ലിക്കുന്ന്, കാസർകോട് — സവിശേഷതകൾ, ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ.",
  alternates: { canonical: "/hifzul-quran-college" },
};

interface CollegeContactDetails {
  organization_name?: string;
  email?: string;
  secondary_phone?: string;
}

function parseContactDetails(value: string): CollegeContactDetails {
  try {
    const parsed = JSON.parse(value || "{}") as CollegeContactDetails;
    return {
      organization_name: parsed.organization_name || "IRSHADU TWALABA SAHITHYA SAMAJAM",
      email: parsed.email || "irshadutwalaba@gmail.com",
      secondary_phone: parsed.secondary_phone || "9633001713",
    };
  } catch {
    return { organization_name: value || "", email: "irshadutwalaba@gmail.com", secondary_phone: "9633001713" };
  }
}

function phoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

function whatsappNumber(phone: string) {
  const digits = phoneDigits(phone);
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

const featureIcons = [
  GraduationCap,
  BedDouble,
  BookOpenCheck,
  Monitor,
  BookOpen,
  Languages,
  Mic,
  Library,
  School,
];

export default async function HifzulQuranCollegePage() {
  const [info, photos, videos] = await Promise.all([
    getCachedCollegeInfo(),
    getCachedCollegePhotos(),
    getCachedVideos("college"),
  ]);

  const features = (info?.educational_activities || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\d+[\.\)]\s*/, "").trim())
    .filter(Boolean)
    .filter((line) => !/(?:എസി|എ\.സി\.?|A\.?C\.?)\s*ബെഡ്.?റൂം/i.test(line));
  const contact = parseContactDetails(info?.contact_info || "");
  const vicePrincipalPhone = "+91 70120 64269";
  const phones = [info?.contact_phone || "", vicePrincipalPhone].filter(
    (phone, index, all) => phone.trim() && all.indexOf(phone) === index
  );
  const vicePrincipalName = info?.contact_name?.trim() || "സയ്യിദ് മുസമ്മിൽ നിസാമി";
  const vicePrincipalRole = info?.contact_role?.trim() || "വൈസ് പ്രിൻസിപ്പാൾ";

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-[#0F2A78]">
      <PublicHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#071B38] via-[#0B5ED7] to-[#0D7775] p-6 text-white shadow-xl sm:p-9">
            <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
              <div className="max-w-3xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F3D98E]">
                  <Building2 className="h-3.5 w-3.5" />
                  Hifzul Quran College
                </div>
                <h1 className="text-2xl font-extrabold leading-tight sm:text-4xl">
                  {info?.college_name?.trim() && !info.college_name.toLowerCase().includes("hifzul quran college") && !info.college_name.includes("ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്") ? info.college_name : "അൽ നൂർ ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്"}
                </h1>
                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-100">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {info?.location || "നെല്ലിക്കുന്ന്, കാസർകോട്"}
                </p>
                {info?.introduction && (
                  <p className="mt-5 max-w-2xl border-l-2 border-[#E2C275] pl-4 text-sm font-medium leading-relaxed text-white/90 sm:text-base">
                    {info.introduction}
                  </p>
                )}
                {contact.organization_name && (
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F3D98E]">
                    {contact.organization_name}
                  </p>
                )}
              </div>
              <Link
                href="/"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white hover:text-[#0B1F3A]"
              >
                <ArrowLeft className="h-4 w-4" />
                Home
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
          {features.length > 0 && (
            <div className="white-ui-card rounded-3xl p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B5ED7] to-[#2563EB] text-white shadow-sm">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#0F2A78] sm:text-2xl">സവിശേഷതകൾ</h2>
                  <p className="text-xs font-semibold text-[#0B5ED7]">Academic &amp; Educational Highlights</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {features.map((feature, index) => {
                  const Icon = featureIcons[index % featureIcons.length];
                  return (
                    <article key={index} className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-[#F4F7FC] p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B5ED7] shadow-sm">
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="pt-1 text-sm font-semibold leading-relaxed text-[#0F2A78]">{feature}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {(phones.length > 0 || contact.email) && (
            <div className="white-ui-card rounded-3xl p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#0F2A78]">ബന്ധപ്പെടുക</h2>
                  <p className="text-xs font-semibold text-slate-500">Contact Al Noor Hifzul Quran College</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {phones.map((phone, index) => (
                  <div key={phone} className="rounded-2xl border border-slate-100 bg-[#F4F7FC] p-4">
                    <p className="mb-3 text-base font-extrabold tracking-wide text-[#0F2A78]">{phone}</p>
                    <div className="flex flex-wrap gap-2">
                      <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-4 py-2.5 text-xs font-bold text-white">
                        <Phone className="h-4 w-4" /> Call Now
                      </a>
                      <a href={`https://wa.me/${whatsappNumber(phone)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-2.5 text-xs font-bold text-white">
                        <MessageCircle className="h-4 w-4" /> WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
                {contact.email && (
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#F4F7FC] p-4 text-sm font-semibold text-[#0B5ED7] sm:col-span-2">
                    <Mail className="h-5 w-5 shrink-0" />
                    <span className="break-all">{contact.email}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {photos.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl font-extrabold text-[#0F2A78]">കോളേജ് ചിത്രങ്ങൾ</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo) => (
                  <div key={photo.id} className="white-ui-card overflow-hidden rounded-3xl">
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <img src={photo.image_url} alt={photo.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-extrabold text-[#0F2A78]">{photo.title}</h3>
                      {photo.description && <p className="mt-1 text-xs leading-relaxed text-slate-600">{photo.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {videos.length > 0 && (
            <div>
              <h2 className="mb-5 text-2xl font-extrabold text-[#0F2A78]">College Videos</h2>
              <VideoLibraryClient videos={videos} emptyMessage="No college videos published yet." />
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
