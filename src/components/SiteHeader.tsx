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
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/biography", label: "Biography", icon: User },
  { href: "/gallery", label: "Gallery", icon: Camera },
  { href: "/dars", label: "Dars", icon: BookOpen },
  { href: "/hifzul-quran-college", label: "College", icon: Building2 },
  { href: "/class", label: "Class", icon: PlayCircle },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#C8A253]/25 bg-[#071426]/95 text-white shadow-lg backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 rounded-2xl py-0.5 transition active:scale-[0.98]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E2C275]/60 bg-gradient-to-br from-[#153A6E] via-[#0B1F3A] to-[#0D6E6E] font-display text-sm font-bold tracking-wider text-[#E2C275] shadow-md transition group-hover:border-[#E2C275]">
            MS
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-sm font-bold tracking-wide text-white sm:text-base">
              MUHAMMAD SA‘ADI VALANCHERY
            </p>
            <p className="truncate text-[11px] font-medium text-[#E2C275]">
              മുഹമ്മദ് സഅദി വളാഞ്ചേരി
            </p>
          </div>
        </Link>

        {/* Desktop Icon Pill Navigation Buttons */}
        <nav
          className="hidden items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex"
          aria-label="Main Navigation"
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? "bg-gradient-to-r from-[#C8A253] to-[#E2C275] text-[#071426] shadow-md"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#C8A253]/35 bg-white/10 text-[#E2C275] shadow-sm transition hover:bg-white/15 active:scale-95 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <nav
          className="border-t border-white/10 bg-[#071426] px-4 py-4 lg:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="grid grid-cols-2 gap-2.5">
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
                  className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-95 ${
                    active
                      ? "bg-gradient-to-r from-[#C8A253] to-[#E2C275] text-[#071426] shadow-md"
                      : "border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
