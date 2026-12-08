"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (isAdminRoute) return;

    const prefetchTargets = [...TABS.map((t) => t.href), "/biography"];
    const timer = window.setTimeout(() => {
      for (const href of prefetchTargets) {
        if (href !== pathname) {
          router.prefetch(href);
        }
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [isAdminRoute, pathname, router]);

  if (isAdminRoute) {
    return null;
  }

  const currentPath = pendingHref ?? pathname;

  return (
    <nav
      aria-label="Mobile App Navigation"
      className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-md touch-manipulation rounded-2xl border border-slate-200/90 bg-white/95 px-2 py-1.5 shadow-[0_10px_30px_rgba(15,42,120,0.14)] backdrop-blur-xl lg:hidden"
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
              className={`relative flex w-full cursor-pointer select-none touch-manipulation flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-bold transition-colors active:scale-95 ${
                active ? "text-[#0B5ED7]" : "text-[#0F2A78]/75"
              }`}
            >
              <Icon className="pointer-events-none h-4 w-4" />
              <span className="pointer-events-none">{tab.label}</span>
              {active && (
                <span
                  className="pointer-events-none mt-0.5 h-[3px] w-7 rounded-full bg-[#0B5ED7]"
                  aria-hidden="true"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
