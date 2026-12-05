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
  KeyRound,
  LogOut,
  PlayCircle,
  Share2,
  User,
} from "lucide-react";
import { ToastBanner, type ToastMessage } from "./admin/AdminShared";
import CollegeManagerPanel from "./admin/CollegeManagerPanel";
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
  | "class"
  | "dars"
  | "gallery"
  | "college"
  | "biography"
  | "institutions"
  | "articles"
  | "social"
  | "password";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "gallery", label: "1. Gallery Management", icon: Camera },
  { id: "class", label: "2. Class Management", icon: PlayCircle },
  { id: "dars", label: "3. Dars Management", icon: BookOpen },
  { id: "college", label: "4. Hifzul Quran College", icon: Building2 },
  { id: "biography", label: "5. Biography & Photo", icon: User },
  { id: "institutions", label: "6. Institutional Info", icon: Building },
  { id: "articles", label: "7. Articles", icon: FileText },
  { id: "social", label: "8. Social Media", icon: Share2 },
  { id: "password", label: "9. Admin Password", icon: KeyRound },
];

export default function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("class");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1F3A]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#C8A253]/25 bg-[#0B1F3A] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div>
            <p className="font-display text-base font-bold text-white sm:text-lg">
              Admin Dashboard
            </p>
            <p className="text-[11px] text-[#D4B46A]">
              Muhammad Sa‘adi Valanchery — Portfolio CMS
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Public Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8A253] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-[#D4B46A]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Mobile Tab Selector + Desktop Sidebar */}
        <aside className="lg:col-span-3">
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-3 lg:shadow-sm">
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
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#0B1F3A] text-[#D4B46A] shadow-sm"
                      : "bg-white text-slate-700 hover:bg-slate-100 lg:bg-transparent"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9">
          <ToastBanner toast={toast} onClear={() => setToast(null)} />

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
          {activeTab === "dars" && (
            <VideoManagerPanel
              section="dars"
              heading="Dars"
              onToast={setToast}
            />
          )}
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
