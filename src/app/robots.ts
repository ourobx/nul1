import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/stage"],
      },
    ],
    sitemap: "https://nul1.live/sitemap.xml",
  };
}
