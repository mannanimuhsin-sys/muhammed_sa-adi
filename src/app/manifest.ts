import type { MetadataRoute } from "next";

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
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
