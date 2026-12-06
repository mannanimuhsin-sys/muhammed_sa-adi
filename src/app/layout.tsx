import type { Metadata, Viewport } from "next";
import { cache } from "react";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import { getProfileIconVersion } from "@/lib/icon-version";
import { getSiteProfile } from "@/lib/store";
import "./globals.css";

const getCachedIconVersion = cache(async (): Promise<string> => {
  try {
    const profile = await getSiteProfile();
    return getProfileIconVersion(profile.official_photo_url);
  } catch {
    return "default";
  }
});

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
    : "https://muhammed-sa-adi.onrender.com");

export async function generateMetadata(): Promise<Metadata> {
  const iconVersion = await getCachedIconVersion();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Muhammad Sa‘adi Valanchery | Islamic Scholar & Religious Educator",
      template: "%s | Muhammad Sa‘adi Valanchery",
    },
    description:
      "Official portfolio website of Usthad Muhammad Sa‘adi Valanchery (മുഹമ്മദ് സഅദി വളാഞ്ചേരി), Islamic Scholar, Religious Educator, and Vice President of Kasaragod District Jamiyyathul Mudarriseen.",
    keywords: [
      "Muhammad Saadi Valanchery",
      "Usthad Muhammad Saadi",
      "Muhammad Saadi Biography",
      "Muhammad Saadi Islamic Classes",
      "Muhammad Saadi Dars",
      "Muhammad Saadi Lectures",
      "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
      "Hifzul Quran College",
      "Kasaragod District Jamiyyathul Mudarriseen",
    ],
    authors: [{ name: "Muhammad Sa‘adi Valanchery" }],
    openGraph: {
      type: "website",
      locale: "en_IN",
      alternateLocale: ["ml_IN"],
      siteName: "Muhammad Sa‘adi Valanchery",
      title: "Muhammad Sa‘adi Valanchery | Official Portfolio",
      description:
        "Official digital identity, biography, photo gallery, Dars, Hifzul Quran College profile, and Islamic classes of Usthad Muhammad Sa‘adi Valanchery.",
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
          url: `/api/app-icon?size=64&v=${iconVersion}`,
          sizes: "64x64",
          type: "image/png",
        },
        {
          url: `/api/app-icon?size=192&v=${iconVersion}`,
          sizes: "192x192",
          type: "image/png",
        },
        {
          url: `/api/app-icon?size=512&v=${iconVersion}`,
          sizes: "512x512",
          type: "image/png",
        },
      ],
      apple: [
        {
          url: `/api/app-icon?size=180&v=${iconVersion}`,
          sizes: "180x180",
          type: "image/png",
        },
        {
          url: `/api/app-icon?size=152&v=${iconVersion}`,
          sizes: "152x152",
          type: "image/png",
        },
        {
          url: `/api/app-icon?size=120&v=${iconVersion}`,
          sizes: "120x120",
          type: "image/png",
        },
      ],
      shortcut: `/api/app-icon?size=64&v=${iconVersion}`,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const iconVersion = await getCachedIconVersion();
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Muhammad Sa‘adi Valanchery",
    alternateName: [
      "മുഹമ്മദ് സഅദി വളാഞ്ചേരി",
      "Usthad Muhammad Saadi",
      "Muhammad Saadi Valanchery",
    ],
    jobTitle: "Islamic Scholar and Religious Educator",
    affiliation: {
      "@type": "Organization",
      name: "Kasaragod District Jamiyyathul Mudarriseen",
    },
    url: siteUrl,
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
      </head>
      <body className="min-h-full flex flex-col bg-[#F4F7FC] text-[#0F2A78] selection:bg-[#0B5ED7]/15">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <PwaInstallPrompt iconVersion={iconVersion} />
      </body>
    </html>
  );
}
