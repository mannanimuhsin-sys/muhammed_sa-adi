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
  Send,
  User,
} from "lucide-react";
import { listSocialLinks } from "@/lib/store";
import MobileBottomNav from "./MobileBottomNav";

interface SocialLinkRow {
  id: number;
  platform: string;
  label: string;
  url: string;
}

export function getSocialButtonConfig(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes("youtube")) {
    return {
      icon: PlayCircle,
      className:
        "bg-[#EF231A] hover:bg-[#DC1C14] text-white shadow-[0_6px_18px_rgba(239,35,26,0.35)]",
    };
  }
  if (p.includes("whatsapp")) {
    return {
      icon: MessageCircle,
      className:
        "bg-[#22C55E] hover:bg-[#16A34A] text-white shadow-[0_6px_18px_rgba(34,197,94,0.3)]",
    };
  }
  if (p.includes("call") || p.includes("phone")) {
    return {
      icon: Phone,
      className:
        "bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-[0_6px_18px_rgba(37,99,235,0.35)]",
    };
  }
  if (p.includes("telegram")) {
    return {
      icon: Send,
      className:
        "bg-[#0EA5E9] hover:bg-[#0284C7] text-white shadow-[0_6px_18px_rgba(14,165,233,0.35)]",
    };
  }
  if (p.includes("instagram")) {
    return {
      icon: Camera,
      className:
        "bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#8B5CF6] text-white shadow-[0_6px_18px_rgba(236,72,153,0.35)]",
    };
  }
  return {
    icon: Globe,
    className:
      "bg-[#0B5ED7] hover:bg-[#094DB1] text-white shadow-[0_6px_18px_rgba(11,94,215,0.3)]",
  };
}

export default async function SiteFooter() {
  const socialLinks = (await listSocialLinks(false)) as SocialLinkRow[];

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
        <div className="white-ui-card mx-auto max-w-4xl rounded-3xl p-6 text-slate-700 sm:p-8">
          <div className="flex flex-col items-center justify-between gap-5 border-b border-slate-100 pb-6 text-center md:flex-row md:text-left">
            <div>
              <p className="text-lg font-extrabold text-[#0F2A78]">
                Muhammad Sa‘adi Valanchery
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0B5ED7]">
                മുഹമ്മദ് സഅദി വളാഞ്ചേരി
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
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
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2 text-xs font-bold text-[#0F2A78] transition hover:bg-[#0B5ED7] hover:text-white active:scale-95"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{btn.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 border-b border-slate-100 pb-5">
              {socialLinks.map((link) => {
                const cfg = getSocialButtonConfig(link.platform);
                const Icon = cfg.icon;
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition active:scale-95 ${cfg.className}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{link.label || link.platform}</span>
                    <ExternalLink className="h-3 w-3 opacity-80" />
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
              className="text-[11px] text-slate-400/80 transition hover:text-[#0B5ED7]"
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
