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
      className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md rounded-2xl border border-white/15 bg-[#061822]/95 px-2 py-1.5 text-white shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden"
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
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-semibold transition active:scale-95 ${
                active
                  ? "bg-[#10B981] text-white shadow-md"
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
