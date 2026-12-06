import type { MetadataRoute } from "next";

const ICON_VERSION = "official-2";

export default function manifest(): MetadataRoute.Manifest {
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
        src: `/icons/icon-192.png?v=${ICON_VERSION}`,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `/icons/icon-512.png?v=${ICON_VERSION}`,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `/icons/icon-512-maskable.png?v=${ICON_VERSION}`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
