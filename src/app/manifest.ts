import type { MetadataRoute } from "next";
import { getProfileIconVersion } from "@/lib/icon-version";
import { getSiteProfile } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const profile = await getSiteProfile();
  const v = getProfileIconVersion(profile.official_photo_url);

  return {
    name: "Muhammad Sa‘adi Valanchery — Official Portfolio",
    short_name: "Muhammad Sa‘adi",
    description:
      "Official portfolio, biography, gallery, Dars, Hifzul Quran College, and Islamic classes of Muhammad Sa‘adi Valanchery.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F7FC",
    theme_color: "#0B5ED7",
    icons: [
      {
        src: `/api/app-icon?size=192&v=${v}`,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `/api/app-icon?size=512&v=${v}`,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `/api/app-icon?size=512&v=${v}`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
