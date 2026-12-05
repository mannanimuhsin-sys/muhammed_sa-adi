import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Muhammad Sa‘adi Valanchery — Official Portfolio",
    short_name: "Muhammad Sa‘adi",
    description:
      "Official portfolio, biography, gallery, Dars, Hifzul Quran College, and Islamic classes of Muhammad Sa‘adi Valanchery.",
    start_url: "/",
    display: "standalone",
    background_color: "#061522",
    theme_color: "#061522",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
