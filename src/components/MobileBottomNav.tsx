"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Building2, Camera, Home, PlayCircle } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/gallery", label: "Gallery", icon: Camera },
  { href: "/dars", label: "Dars", icon: BookOpen },
  { href: "/hifzul-quran-college", label: "College", icon: Building2 },
  { href: "/class", label: "Class", icon: PlayCircle },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile App Navigation"
      className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md rounded-3xl border border-[#C8A253]/35 bg-[#071426]/95 px-2 py-2 text-white shadow-[0_12px_35px_rgba(7,20,38,0.45)] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold tracking-wide transition active:scale-95 ${
                active
                  ? "bg-gradient-to-br from-[#C8A253] to-[#E2C275] text-[#071426] shadow-md"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
