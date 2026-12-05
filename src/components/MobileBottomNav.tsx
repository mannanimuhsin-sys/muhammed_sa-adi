"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const currentPath = pendingHref ?? pathname;

  return (
    <nav
      aria-label="Mobile App Navigation"
      className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-md touch-manipulation rounded-2xl border border-white/15 bg-[#061822]/95 px-2 py-1.5 text-white shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? currentPath === "/"
              : currentPath.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={true}
              onClick={() => {
                if (tab.href !== pathname) {
                  setPendingHref(tab.href);
                }
              }}
              className={`flex w-full cursor-pointer select-none touch-manipulation flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-semibold transition-colors ${
                active
                  ? "bg-[#10B981] text-white shadow-md"
                  : "text-slate-300"
              }`}
            >
              <Icon className="pointer-events-none h-4 w-4" />
              <span className="pointer-events-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
