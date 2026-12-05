import Link from "next/link";
import { getDb } from "@/lib/db";
import MobileBottomNav from "./MobileBottomNav";

interface SocialLinkRow {
  id: number;
  platform: string;
  label: string;
  url: string;
}

export default function SiteFooter() {
  const db = getDb();
  const socialLinks = db
    .prepare(
      "SELECT id, platform, label, url FROM social_links WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    )
    .all() as unknown as SocialLinkRow[];

  return (
    <>
      <footer className="mt-auto border-t border-[#C8A253]/25 bg-[#061326] pb-24 text-slate-300 md:pb-10">
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 border-b border-white/10 pb-8 text-center md:flex-row md:text-left">
          <div>
            <p className="font-display text-lg font-semibold tracking-wide text-white">
              MUHAMMAD SA‘ADI VALANCHERY
            </p>
            <p className="mt-1 text-sm text-[#D4B46A]">
              മുഹമ്മദ് സഅദി വളാഞ്ചേരി
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Islamic Scholar &amp; Religious Educator • Vice President, Kasaragod District Jamiyyathul Mudarriseen
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
            <Link href="/biography" className="hover:text-[#D4B46A] transition">
              Biography
            </Link>
            <Link href="/gallery" className="hover:text-[#D4B46A] transition">
              Gallery
            </Link>
            <Link href="/dars" className="hover:text-[#D4B46A] transition">
              Dars (ദർസ്)
            </Link>
            <Link href="/hifzul-quran-college" className="hover:text-[#D4B46A] transition">
              Hifzul Quran College
            </Link>
            <Link href="/class" className="hover:text-[#D4B46A] transition">
              Class
            </Link>
          </div>
        </div>

        {socialLinks.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#C8A253]/30 bg-white/5 px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-[#D4B46A] hover:text-[#D4B46A]"
              >
                {link.label || link.platform}
              </a>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-[11px] text-slate-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} Muhammad Sa‘adi Valanchery. Official Portfolio.
          </p>
          <Link
            href="/admin/login"
            className="text-[11px] text-slate-600 transition hover:text-slate-400"
          >
            Muhsin Mannani
          </Link>
        </div>
      </div>
    </footer>
    <MobileBottomNav />
    </>
  );
}
