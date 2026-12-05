"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Building2,
  Camera,
  Home,
  Menu,
  PlayCircle,
  User,
  UserCheck,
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

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white text-slate-900 shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Green Rounded Square Logo + Name & Subtitle */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 transition active:scale-[0.98]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F9D68] text-white shadow-sm">
            <UserCheck className="h-6 w-6" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Muhammad Sa‘adi Valanchery
            </p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              OFFICIAL SCHOLAR PROFILE
            </p>
          </div>
        </Link>

        {/* Desktop Quick Navigation Buttons */}
        <nav
          className="hidden items-center gap-1 lg:flex"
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? "bg-[#0F9D68] text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label === "Hifzul Quran College" ? "College" : item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Hamburger Menu Button (always cleanly visible on mobile/tablet, and drawer toggle) */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:bg-slate-100 active:scale-95 lg:hidden"
          aria-label="Open navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Navigation Drawer */}
      {open && (
        <div className="fixed inset-x-0 top-[68px] z-50 border-b border-white/15 bg-[#071A24]/95 px-4 py-4 text-white shadow-2xl backdrop-blur-xl lg:hidden">
          <nav className="mx-auto grid max-w-md gap-2" aria-label="Mobile Drawer Navigation">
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
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98] ${
                    active
                      ? "bg-[#10B981] text-white shadow-md"
                      : "border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                      active ? "bg-white/20" : "bg-white/10 text-[#6EE7B7]"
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
