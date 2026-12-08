import type { Metadata, Viewport } from "next";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import "./globals.css";

const ICON_VERSION = "official-4";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0B5ED7",
};

const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://muhammed-sa-adi-lqpc.vercel.app");

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Muhammad Saadi Valanchery | Usthad Muhammad Sa‘adi Official Website",
      template: "%s | Muhammad Saadi Valanchery",
    },
    description:
      "Official website and Dars app of Usthad Muhammad Saadi Valanchery (Muhammad Sa‘adi Valanchery / മുഹമ്മദ് സഅദി വളാഞ്ചേരി), Islamic Scholar, Religious Educator, and Vice President of Kasaragod District Jamiyyathul Mudarriseen.",
    keywords: [
      "Muhammad Saadi Valanchery",
      "Muhammad Sa'adi Valanchery",
      "Usthad Muhammad Saadi Valanchery",
      "Usthad Muhammad Saadi",
      "Muhammad Saadi Biography",
      "Muhammad Saadi Islamic Classes",
      "Muhammad Saadi Dars",
      "Muhammad Saadi Lectures",
      "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
      "Hifzul Quran College",
      "Kasaragod District Jamiyyathul Mudarriseen",
    ],
    authors: [{ name: "Muhammad Saadi Valanchery" }],
    openGraph: {
      type: "website",
      locale: "en_IN",
      alternateLocale: ["ml_IN"],
      siteName: "Muhammad Saadi Valanchery",
      title: "Muhammad Saadi Valanchery | Official Website",
      description:
        "Official digital identity, biography, photo gallery, Dars, Hifzul Quran College profile, and Islamic classes of Usthad Muhammad Saadi Valanchery.",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: "/",
    },
    verification: {
      google: "gfKebnMPZJnoBgT_-MLy9nKAlJ7eN-n50stPll7CRaE",
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "Muhammad Sa‘adi",
    },
    icons: {
      icon: [
        {
          url: `/icons/icon-48.png?v=${ICON_VERSION}`,
          sizes: "48x48",
          type: "image/png",
        },
        {
          url: `/icons/icon-96.png?v=${ICON_VERSION}`,
          sizes: "96x96",
          type: "image/png",
        },
        {
          url: `/icons/icon-144.png?v=${ICON_VERSION}`,
          sizes: "144x144",
          type: "image/png",
        },
        {
          url: `/icons/icon-192.png?v=${ICON_VERSION}`,
          sizes: "192x192",
          type: "image/png",
        },
        {
          url: `/icons/icon-512.png?v=${ICON_VERSION}`,
          sizes: "512x512",
          type: "image/png",
        },
      ],
      apple: [
        {
          url: `/icons/apple-touch-icon-180.png?v=${ICON_VERSION}`,
          sizes: "180x180",
          type: "image/png",
        },
        {
          url: `/icons/apple-touch-icon-152.png?v=${ICON_VERSION}`,
          sizes: "152x152",
          type: "image/png",
        },
        {
          url: `/icons/apple-touch-icon-120.png?v=${ICON_VERSION}`,
          sizes: "120x120",
          type: "image/png",
        },
      ],
      shortcut: `/favicon.ico?v=${ICON_VERSION}`,
    },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const earlyInstallScript = `
    (function () {
      try {
        window.__deferredInstallPrompt = null;
        window.addEventListener("beforeinstallprompt", function (e) {
          e.preventDefault();
          window.__deferredInstallPrompt = e;
          window.dispatchEvent(new Event("usthad:beforeinstallprompt"));
        });
        window.addEventListener("appinstalled", function () {
          window.__deferredInstallPrompt = null;
          try { localStorage.setItem("usthad_app_installed", "1"); } catch (err) {}
          window.dispatchEvent(new Event("usthad:appinstalled"));
        });
      } catch (err) {}
    })();
  `;
  const startupSplashScript = `
    (function () {
      var startedAt = Date.now();
      function hideStartupSplash() {
        var splash = document.getElementById("app-startup-splash");
        if (!splash) return;
        var remaining = Math.max(0, 850 - (Date.now() - startedAt));
        window.setTimeout(function () {
          splash.classList.add("app-startup-splash--hidden");
          window.setTimeout(function () {
            if (splash.parentNode) splash.parentNode.removeChild(splash);
          }, 300);
        }, remaining);
      }
      // Always provide a fallback so a delayed resource cannot leave the
      // startup layer above the app and block navigation taps.
      window.setTimeout(hideStartupSplash, 2500);
      if (document.readyState === "complete") {
        hideStartupSplash();
      } else {
        window.addEventListener("load", hideStartupSplash, { once: true });
      }
    })();
  `;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Muhammad Saadi Valanchery",
        alternateName: [
          "Muhammad Sa‘adi Valanchery",
          "Usthad Muhammad Saadi Valanchery",
          "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
        ],
        url: siteUrl,
      },
      {
        "@type": "Person",
        name: "Muhammad Saadi Valanchery",
        alternateName: [
          "Muhammad Sa‘adi Valanchery",
          "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
          "Usthad Muhammad Saadi Valanchery",
          "Usthad Muhammad Saadi",
        ],
        jobTitle: "Islamic Scholar and Religious Educator",
        affiliation: {
          "@type": "Organization",
          name: "Kasaragod District Jamiyyathul Mudarriseen",
        },
        image: `${siteUrl}/icons/icon-512.png?v=${ICON_VERSION}`,
        url: siteUrl,
      },
    ],
  };

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: earlyInstallScript }} />
        <script dangerouslySetInnerHTML={{ __html: startupSplashScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[#F4F7FC] text-[#0F2A78] selection:bg-[#0B5ED7]/15">
        <div id="app-startup-splash" className="app-startup-splash" aria-label="Loading app">
          <img
            src={`/icons/icon-512.png?v=${ICON_VERSION}`}
            alt="Muhammad Sa‘adi Valanchery app logo"
            className="app-startup-splash__logo"
            fetchPriority="high"
          />
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <PwaInstallPrompt />
      </body>
    </html>
  );
}
