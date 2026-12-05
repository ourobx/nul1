import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NUL1 — Geçici Kolektif Tuval",
    short_name: "NUL1",
    description: "Gece yarısı silinen, anonim ve kolektif dijital deneyim.",
    start_url: "/",
    display: "standalone",
    background_color: "#05060a",
    theme_color: "#05060a",
    icons: [
      { src: "/nul1-logo.png", sizes: "1080x1080", type: "image/png" },
    ],
  };
}
