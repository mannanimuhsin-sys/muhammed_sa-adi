import Link from "next/link";
import {
  BookOpen,
  Building2,
  Camera,
  ExternalLink,
  Globe,
  MessageCircle,
  Phone,
  PlayCircle,
  User,
} from "lucide-react";
import { getDb } from "@/lib/db";
import MobileBottomNav from "./MobileBottomNav";

interface SocialLinkRow {
  id: number;
  platform: string;
  label: string;
  url: string;
}

function getSocialMeta(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes("whatsapp")) {
    return {
      icon: MessageCircle,
      style: "bg-emerald-600/20 border-emerald-400/40 text-emerald-300 hover:bg-emerald-600 hover:text-white",
    };
  }
  if (p.includes("call") || p.includes("phone")) {
    return {
      icon: Phone,
      style: "bg-teal-600/20 border-teal-400/40 text-teal-300 hover:bg-teal-600 hover:text-white",
    };
  }
  if (p.includes("youtube")) {
    return {
      icon: PlayCircle,
      style: "bg-rose-600/20 border-rose-400/40 text-rose-300 hover:bg-rose-600 hover:text-white",
    };
  }
  return {
    icon: Globe,
    style: "bg-white/10 border-[#C8A253]/35 text-[#E2C275] hover:bg-[#C8A253] hover:text-[#071426]",
  };
}

export default function SiteFooter() {
  const db = getDb();
  const socialLinks = db
    .prepare(
      "SELECT id, platform, label, url FROM social_links WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    )
    .all()
    .map((r) => ({ ...r })) as unknown as SocialLinkRow[];

  const quickButtons = [
    { href: "/biography", label: "Biography", icon: User },
    { href: "/gallery", label: "Gallery", icon: Camera },
    { href: "/dars", label: "Dars", icon: BookOpen },
    { href: "/hifzul-quran-college", label: "College", icon: Building2 },
    { href: "/class", label: "Class", icon: PlayCircle },
  ];

  return (
    <>
      <footer className="mt-auto px-4 pb-24 pt-6 sm:px-6 md:pb-10">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[#C8A253]/30 app-gradient-hero p-6 text-slate-200 shadow-2xl sm:p-8">
          <div className="flex flex-col items-center justify-between gap-6 border-b border-white/10 pb-6 text-center lg:flex-row lg:text-left">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A253]/40 bg-white/5 px-3 py-1 text-[11px] font-semibold text-[#E2C275]">
                Official Digital Portfolio
              </div>
              <p className="font-display mt-3 text-xl font-bold tracking-wide text-white">
                MUHAMMAD SA‘ADI VALANCHERY
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#E2C275]">
                മുഹമ്മദ് സഅദി വളാഞ്ചേരി
              </p>
              <p className="mt-1.5 text-xs text-slate-300">
                Islamic Scholar &amp; Religious Educator • Vice President, Kasaragod District Jamiyyathul Mudarriseen
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {quickButtons.map((btn) => {
                const Icon = btn.icon;
                return (
                  <Link
                    key={btn.href}
                    href={btn.href}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#E2C275]/60 hover:bg-[#C8A253] hover:text-[#071426] active:scale-95"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{btn.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 border-b border-white/10 pb-5">
              {socialLinks.map((link) => {
                const meta = getSocialMeta(link.platform);
                const Icon = meta.icon;
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition active:scale-95 ${meta.style}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{link.label || link.platform}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                );
              })}
            </div>
          )}

          <div className="mt-5 flex flex-col items-center justify-between gap-2 text-[11px] text-slate-400 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} Muhammad Sa‘adi Valanchery. Official Portfolio.
            </p>
            <Link
              href="/admin/login"
              className="text-[11px] text-slate-400/70 transition hover:text-[#E2C275]"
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
