"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Building,
  Building2,
  Camera,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  PlayCircle,
  Share2,
  User,
} from "lucide-react";
import { ToastBanner, type ToastMessage } from "./admin/AdminShared";
import AdvertisementManagerPanel from "./admin/AdvertisementManagerPanel";
import CollegeManagerPanel from "./admin/CollegeManagerPanel";
import DarsManagerPanel from "./admin/DarsManagerPanel";
import {
  ArticlesManagerPanel,
  BiographyManagerPanel,
  InstitutionsManagerPanel,
  PasswordManagerPanel,
  SocialManagerPanel,
} from "./admin/ContentManagerPanels";
import GalleryManagerPanel from "./admin/GalleryManagerPanel";
import VideoManagerPanel from "./admin/VideoManagerPanel";

type TabId =
  | "ads"
  | "gallery"
  | "class"
  | "dars"
  | "college"
  | "biography"
  | "institutions"
  | "articles"
  | "social"
  | "password";

const TABS: Array<{
  id: TabId;
  shortLabel: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "ads", shortLabel: "Advertisements", label: "0. Advertisement Management", icon: ImageIcon },
  { id: "gallery", shortLabel: "Gallery & Photo", label: "1. Gallery & Profile Photo", icon: Camera },
  { id: "class", shortLabel: "Class Videos", label: "2. Class Management", icon: PlayCircle },
  { id: "dars", shortLabel: "Dars Videos", label: "3. Dars Management", icon: BookOpen },
  { id: "college", shortLabel: "Hifzul College", label: "4. Hifzul Quran College", icon: Building2 },
  { id: "biography", shortLabel: "Biography", label: "5. Biography & Profile", icon: User },
  { id: "institutions", shortLabel: "Institutions", label: "6. Institutional Info", icon: Building },
  { id: "articles", shortLabel: "Articles", label: "7. Articles", icon: FileText },
  { id: "social", shortLabel: "Social Links", label: "8. Social Media", icon: Share2 },
  { id: "password", shortLabel: "Password", label: "9. Admin Password", icon: KeyRound },
];

export default function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("gallery");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F1F5F9] pb-24 text-[#0B1F3A]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#C8A253]/30 bg-[#071426] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-white sm:text-lg">
              Admin Dashboard
            </p>
            <p className="truncate text-[11px] font-medium text-[#E2C275]">
              Muhammad Sa‘adi Valanchery — Portfolio CMS
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 active:scale-95"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8A253] px-3.5 py-2 text-xs font-bold text-[#071426] shadow transition hover:bg-[#E2C275] active:scale-95"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-5 sm:px-6 lg:grid-cols-12">
        {/* Section Navigation Buttons (Clean Mobile Grid + Desktop Sidebar) */}
        <aside className="min-w-0 lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="mb-2.5 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Management Sections
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setToast(null);
                    }}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition active:scale-[0.98] sm:text-sm ${
                      active
                        ? "bg-gradient-to-r from-[#0B1F3A] to-[#0D6E6E] text-white shadow-md"
                        : "border border-slate-200 bg-slate-50 text-[#0B1F3A] hover:border-[#C8A253] hover:bg-[#FBF5E6]/50 lg:border-transparent lg:bg-transparent"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? "bg-[#C8A253] text-[#071426]"
                          : "bg-slate-200/70 text-[#0B1F3A]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="truncate lg:hidden">{tab.shortLabel}</span>
                    <span className="hidden truncate lg:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 lg:col-span-9">
          <ToastBanner toast={toast} onClear={() => setToast(null)} />

          {activeTab === "ads" && (
            <AdvertisementManagerPanel onToast={setToast} />
          )}
          {activeTab === "gallery" && (
            <GalleryManagerPanel onToast={setToast} />
          )}
          {activeTab === "class" && (
            <VideoManagerPanel
              section="class"
              heading="Class"
              onToast={setToast}
            />
          )}
          {activeTab === "dars" && <DarsManagerPanel onToast={setToast} />}
          {activeTab === "college" && (
            <CollegeManagerPanel onToast={setToast} />
          )}
          {activeTab === "biography" && (
            <BiographyManagerPanel onToast={setToast} />
          )}
          {activeTab === "institutions" && (
            <InstitutionsManagerPanel onToast={setToast} />
          )}
          {activeTab === "articles" && (
            <ArticlesManagerPanel onToast={setToast} />
          )}
          {activeTab === "social" && (
            <SocialManagerPanel onToast={setToast} />
          )}
          {activeTab === "password" && (
            <PasswordManagerPanel onToast={setToast} />
          )}
        </main>
      </div>
    </div>
  );
}
