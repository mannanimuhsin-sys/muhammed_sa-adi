"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/biography", label: "Biography" },
  { href: "/gallery", label: "Gallery" },
  { href: "/dars", label: "Dars (ദർസ്)" },
  { href: "/hifzul-quran-college", label: "Hifzul Quran College" },
  { href: "/class", label: "Class" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#C8A253]/20 bg-[#0B1F3A]/95 text-white shadow-md backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C8A253]/60 bg-gradient-to-br from-[#163459] to-[#08172C] text-sm font-bold tracking-wider text-[#D4B46A] shadow-inner transition group-hover:border-[#D4B46A]">
            MS
          </div>
          <div className="leading-tight">
            <p className="font-display text-sm font-semibold tracking-wide text-white sm:text-base">
              MUHAMMAD SA‘ADI VALANCHERY
            </p>
            <p className="text-[11px] font-medium text-[#D4B46A]/95">
              മുഹമ്മദ് സഅദി വളാഞ്ചേരി
            </p>
          </div>
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 lg:flex"
          aria-label="Main Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition xl:text-sm ${
                  active
                    ? "bg-[#C8A253] text-[#0B1F3A] shadow-sm"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-white/10 bg-[#08172C] px-4 py-3 lg:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#C8A253] text-[#0B1F3A]"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
