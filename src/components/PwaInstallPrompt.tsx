"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Compass, Download, MoreVertical, PlusSquare, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __deferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

type MobilePlatform = "android" | "ios" | null;

const SESSION_DISMISS_KEY = "usthad_install_dismissed";
const INSTALLED_STORAGE_KEY = "usthad_app_installed";

function isRunningStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    nav.standalone === true ||
    document.referrer.startsWith("android-app://")
  );
}

function detectMobilePlatform(): { platform: MobilePlatform; isIosSafari: boolean } {
  if (typeof window === "undefined") {
    return { platform: null, isIosSafari: false };
  }
  const ua = window.navigator.userAgent || "";
  const isAndroid = /android/i.test(ua);
  if (isAndroid) {
    return { platform: "android", isIosSafari: false };
  }

  const isIos =
    /iphone|ipad|ipod/i.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);

  if (isIos) {
    const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !isOtherIosBrowser;
    return { platform: "ios", isIosSafari: isSafari };
  }

  return { platform: null, isIosSafari: false };
}

export default function PwaInstallPrompt() {
  const pathname = usePathname();
  const [platform, setPlatform] = useState<MobilePlatform>(null);
  const [isIosSafari, setIsIosSafari] = useState(true);
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosSteps, setShowIosSteps] = useState(false);
  const [showAndroidFallback, setShowAndroidFallback] = useState(false);
  const [installing, setInstalling] = useState(false);

  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      const SW_BUILD = "2026-12-08-cache-refresh-2";
      let hadController = Boolean(navigator.serviceWorker.controller);
      const reloadKey = `usthad_sw_reloaded_${SW_BUILD}`;

      const refreshWorker = async () => {
        try {
          const registration = await navigator.serviceWorker.register(
            `/sw.js?v=${SW_BUILD}`,
            { scope: "/", updateViaCache: "none" }
          );
          await registration.update();

          if (registration.waiting) {
            registration.waiting.postMessage("SKIP_WAITING");
          }

          registration.addEventListener("updatefound", () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed" && navigator.serviceWorker.controller) {
                installing.postMessage("SKIP_WAITING");
              }
            });
          });
        } catch {
          // Keep the website usable if service-worker updates are unavailable.
        }
      };

      void refreshWorker();

      const refreshOnReturn = () => {
        if (navigator.onLine) void refreshWorker();
      };
      window.addEventListener("pageshow", refreshOnReturn);
      window.addEventListener("focus", refreshOnReturn);
      window.addEventListener("online", refreshOnReturn);
      const updateTimer = window.setInterval(refreshOnReturn, 30 * 60 * 1000);

      const handleControllerChange = () => {
        if (!hadController) {
          hadController = true;
          return;
        }
        try {
          if (sessionStorage.getItem(reloadKey) !== "1") {
            sessionStorage.setItem(reloadKey, "1");
            window.location.reload();
          }
        } catch {
          window.location.reload();
        }
      };
      navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

      window.addEventListener("pagehide", () => {
        window.clearInterval(updateTimer);
        window.removeEventListener("pageshow", refreshOnReturn);
        window.removeEventListener("focus", refreshOnReturn);
        window.removeEventListener("online", refreshOnReturn);
        navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
      }, { once: true });
    }

    const syncEarlyPrompt = () => {
      if (window.__deferredInstallPrompt) {
        setDeferredPrompt(window.__deferredInstallPrompt);
      }
    };

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__deferredInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleAppInstalled = () => {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      setVisible(false);
    };

    syncEarlyPrompt();
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("usthad:beforeinstallprompt", syncEarlyPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("usthad:appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("usthad:beforeinstallprompt", syncEarlyPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("usthad:appinstalled", handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isAdminRoute) {
      setVisible(false);
      return;
    }

    if (isRunningStandalone()) {
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      setVisible(false);
      return;
    }

    try {
      if (
        localStorage.getItem(INSTALLED_STORAGE_KEY) === "1" ||
        sessionStorage.getItem(SESSION_DISMISS_KEY) === "1"
      ) {
        setVisible(false);
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const detected = detectMobilePlatform();
    if (!detected.platform) {
      setVisible(false);
      return;
    }

    setPlatform(detected.platform);
    setIsIosSafari(detected.isIosSafari);

    // Wait briefly for initial paint and to allow beforeinstallprompt to fire on Android
    const delayMs =
      detected.platform === "android" && !window.__deferredInstallPrompt ? 900 : 450;

    const timer = window.setTimeout(() => {
      try {
        if (
          localStorage.getItem(INSTALLED_STORAGE_KEY) === "1" ||
          sessionStorage.getItem(SESSION_DISMISS_KEY) === "1" ||
          isRunningStandalone()
        ) {
          return;
        }
      } catch {
        // Ignore storage access errors
      }
      setVisible(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isAdminRoute]);

  const dismissForSession = () => {
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
    setShowIosSteps(false);
    setShowAndroidFallback(false);
  };

  const handleInstallClick = async () => {
    if (platform === "ios") {
      setShowIosSteps(true);
      return;
    }

    const promptEvent = deferredPrompt ?? window.__deferredInstallPrompt ?? null;
    if (promptEvent) {
      setInstalling(true);
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        window.__deferredInstallPrompt = null;
        setDeferredPrompt(null);

        if (choice.outcome === "accepted") {
          try {
            localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
          } catch {
            // Ignore storage errors
          }
          setVisible(false);
        } else {
          dismissForSession();
        }
      } catch {
        setShowAndroidFallback(true);
      } finally {
        setInstalling(false);
      }
      return;
    }

    setShowAndroidFallback(true);
  };

  if (!visible || !platform || isAdminRoute) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0F2A78]/50 p-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-5"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white text-[#0F2A78] shadow-[0_24px_60px_rgba(15,42,120,0.28)]">
        {/* Top White & Blue Accent Bar */}
        <div className="white-ui-header-bg relative px-5 pb-4 pt-5 text-white">
          <button
            type="button"
            onClick={dismissForSession}
            aria-label="Close install popup"
            className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3.5 pr-8">
            <img
              src="/icons/icon-192.png?v=official-4"
              alt="Dars App Icon"
              className="h-14 w-14 shrink-0 rounded-2xl border-2 border-white/80 bg-[#131313] object-cover shadow-md"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-50">
                <Smartphone className="h-3 w-3" />
                {platform === "ios" ? "iPhone App" : "Android App"}
              </span>
              <h2
                id="pwa-install-title"
                className="mt-1 truncate text-base font-bold leading-snug text-white"
              >
                Muhammad Sa‘adi Valanchery
              </h2>
              <p className="text-[11px] font-medium text-blue-100">
                Official Dars &amp; Scholar App
              </p>
            </div>
          </div>
        </div>

        {/* Popup Body */}
        <div className="p-5">
          {platform === "android" && !showAndroidFallback && (
            <>
              <div className="rounded-2xl border border-blue-100 bg-[#F4F7FC] p-4">
                <p className="text-base font-bold leading-relaxed text-[#0F2A78]">
                  ആപ്പ് നിങ്ങളുടെ ഫോണിൽ ഇൻസ്റ്റാൾ ചെയ്യൂ.
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-600">
                  Install the App on your phone.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  disabled={installing}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(22,163,74,0.6)] transition hover:bg-[#15803D] active:scale-[0.98] disabled:opacity-70"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>{installing ? "Opening..." : "Install"}</span>
                </button>

                <button
                  type="button"
                  onClick={dismissForSession}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-[#DC2626] shadow-sm transition hover:bg-red-50 active:scale-[0.98]"
                >
                  Not Now
                </button>
              </div>
            </>
          )}

          {platform === "android" && showAndroidFallback && (
            <div className="space-y-3.5">
              <div className="rounded-2xl border border-blue-100 bg-[#F4F7FC] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B5ED7]">
                  <MoreVertical className="h-4 w-4" />
                  <span>Browser Install Guide</span>
                </div>
                <p className="text-sm font-semibold leading-relaxed text-[#0F2A78]">
                  മുകളിലുള്ള ബ്രൗസർ മെനു (⋮) തുറന്ന് &lsquo;Install app&rsquo; അല്ലെങ്കിൽ &lsquo;Add to Home screen&rsquo; തിരഞ്ഞെടുക്കുക. (Google App-ൽ ആണെങ്കിൽ ആദ്യം &lsquo;Open in Chrome&rsquo; ഉപയോഗിക്കുക.)
                </p>
                <p className="text-xs font-medium leading-relaxed text-slate-600">
                  Tap the browser menu (⋮) at the top and choose &lsquo;Install app&rsquo; or &lsquo;Add to Home screen&rsquo;. If opened inside Google Search app, tap &lsquo;Open in Chrome&rsquo; first.
                </p>
              </div>

              <button
                type="button"
                onClick={dismissForSession}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#0F2A78] transition hover:bg-slate-50 active:scale-[0.98]"
              >
                മനസ്സിലായി / Close
              </button>
            </div>
          )}

          {platform === "ios" && !showIosSteps && (
            <>
              <div className="rounded-2xl border border-blue-100 bg-[#F4F7FC] p-4">
                <p className="text-[15px] font-bold leading-relaxed text-[#0F2A78]">
                  ആപ്പ് നിങ്ങളുടെ ഫോണിൽ ഇൻസ്റ്റാൾ ചെയ്യാൻ താഴെയുള്ള നിർദേശങ്ങൾ പാലിക്കുക.
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-600">
                  Follow the instructions below to install the Dars App on your iPhone.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(22,163,74,0.6)] transition hover:bg-[#15803D] active:scale-[0.98]"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>Install</span>
                </button>

                <button
                  type="button"
                  onClick={dismissForSession}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-[#DC2626] shadow-sm transition hover:bg-red-50 active:scale-[0.98]"
                >
                  Not Now
                </button>
              </div>
            </>
          )}

          {platform === "ios" && showIosSteps && (
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#0B5ED7]">
                <Compass className="h-3.5 w-3.5" />
                <span>Use Safari Browser on iPhone</span>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-[#F4F7FC] p-4 space-y-2.5">
                <p className="text-[13.5px] font-bold leading-relaxed text-[#0F2A78]">
                  നിങ്ങളുടെ iPhone-ലെ Share ബട്ടൺ (⬆️) ക്ലിക്ക് ചെയ്യുക. തുടർന്ന് ‘Add to Home Screen’ തിരഞ്ഞെടുക്കുക. അതിനുശേഷം മുകളിൽ കാണുന്ന ‘Add’ ബട്ടൺ അമർത്തുക. അപ്പോൾ ആപ്പ് നിങ്ങളുടെ ഫോണിന്റെ Home Screen-ൽ വരും.
                </p>
                <p className="border-t border-blue-200/70 pt-2.5 text-xs font-semibold leading-relaxed text-slate-600">
                  Tap the Share button (⬆️) in Safari. Select ‘Add to Home Screen’, then tap ‘Add’ at the top. The App will now appear on your iPhone Home Screen like a regular app.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border border-slate-200 bg-white p-2.5">
                  <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#0B5ED7]">
                    <Share className="h-4 w-4" />
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-[#0F2A78]">1. Share (⬆️)</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-2.5">
                  <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#0B5ED7]">
                    <PlusSquare className="h-4 w-4" />
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-[#0F2A78]">
                    2. Add to Home Screen
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-2.5">
                  <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-[#0F2A78]">3. Tap Add</p>
                </div>
              </div>

              {!isIosSafari && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-amber-900">
                  നിങ്ങൾ ഇപ്പോൾ Safari-യിലല്ല ഉള്ളത് എങ്കിൽ, iPhone-ൽ Safari ബ്രൗസർ വഴി ഈ ലിങ്ക് തുറന്ന് Add to Home Screen ചെയ്യുക.
                </p>
              )}

              <button
                type="button"
                onClick={dismissForSession}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl bg-[#0B5ED7] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#094db3] active:scale-[0.98]"
              >
                മനസ്സിലായി / Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
