"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Building2,
  Camera,
  Home,
  Menu,
  PlayCircle,
  User,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/biography", label: "Biography", icon: User },
  { href: "/gallery", label: "Gallery", icon: Camera },
  { href: "/dars", label: "Dars", icon: BookOpen },
  { href: "/hifzul-quran-college", label: "Hifzul Quran College", icon: Building2 },
  { href: "/class", label: "Class", icon: PlayCircle },
];

export default function SiteHeader({
  officialPhotoUrl = "",
}: {
  officialPhotoUrl?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 white-ui-header-bg text-white shadow-md">
      <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Subtle Mosque Silhouette Watermark on Right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 90"
          className="pointer-events-none absolute bottom-0 right-2 h-16 w-auto text-white opacity-15 sm:h-20"
          fill="currentColor"
        >
          <path d="M160 90V44h-12v46h-16V56c0-18 14-30 24-36 10 6 24 18 24 36v34h-20zm38 0V14l-5-10-5 10v76h10zm-88 0V52c-10-8-22-8-32 0v38h32zm-44 0V32l-4-8-4 8v58h8z" />
        </svg>

        {/* Left: Circular Profile Photo + Green Dot + Name & Subtitle */}
        <Link
          href="/"
          className="relative z-10 flex min-w-0 items-center gap-3 transition active:scale-[0.98]"
        >
          <div className="relative shrink-0">
            <div className="h-11 w-11 overflow-hidden rounded-full border-2 border-white bg-white/20 shadow-md">
              {officialPhotoUrl ? (
                <img
                  src={officialPhotoUrl}
                  alt="Muhammad Sa‘adi Valanchery"
                  className="h-full w-full object-cover"
                  decoding="async"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#094DB1] text-xs font-extrabold text-white">
                  MS
                </div>
              )}
            </div>
            <span
              className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[#0B5ED7] bg-[#22C55E]"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
              Muhammad Sa‘adi Valanchery
            </p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-100">
              OFFICIAL SCHOLAR PROFILE
            </p>
          </div>
        </Link>

        {/* Desktop Quick Navigation Buttons */}
        <nav
          className="relative z-10 hidden items-center gap-1 lg:flex"
          aria-label="Desktop Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition active:scale-95 ${
                  active
                    ? "bg-white text-[#0B5ED7] shadow-sm"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>
                  {item.label === "Hifzul Quran College" ? "College" : item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white transition hover:bg-white/25 active:scale-95 lg:hidden"
          aria-label="Open navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* White & Blue Mobile Drawer */}
      {open && (
        <div className="fixed inset-x-0 top-[72px] z-50 border-b border-slate-200 bg-white px-4 py-4 text-[#0F2A78] shadow-2xl lg:hidden">
          <nav
            className="mx-auto grid max-w-md gap-2"
            aria-label="Mobile Drawer Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition active:scale-[0.98] ${
                    active
                      ? "bg-[#0B5ED7] text-white shadow-md"
                      : "border border-slate-100 bg-[#F4F7FC] text-[#0F2A78] hover:bg-blue-50"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#0B5ED7] shadow-sm"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
