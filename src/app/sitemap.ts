import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: "https://nul1.live", lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: "https://nul1.live/tr", lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: "https://nul1.live/en", lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: "https://nul1.live/archive", lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: "https://nul1.live/projection", lastModified: now, changeFrequency: "hourly", priority: 0.7 },
    { url: "https://nul1.live/manifesto", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: "https://nul1.live/privacy", lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: "https://nul1.live/terms", lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
