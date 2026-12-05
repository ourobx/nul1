import type { Metadata } from "next";
import type { Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nul1.live"),
  title: {
    default: "NUL1 — Geçici Kolektif Tuval",
    template: "%s | NUL1",
  },
  description: "0 kimlik, 1 kolektif iz. Gece yarısı silinen, anonim ve gerçek zamanlı dijital deneyim.",
  keywords: ["NUL1", "kolektif tuval", "geçici sanat", "anonim sosyal deneyim", "dijital sanat", "Türkiye"],
  authors: [{ name: "NUL1" }],
  creator: "NUL1",
  publisher: "NUL1",
  applicationName: "NUL1",
  category: "Digital Art",
  alternates: {
    canonical: "/",
    languages: {
      "tr-TR": "/tr",
      "en-US": "/en",
    },
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    alternateLocale: ["en_US"],
    url: "https://nul1.live",
    siteName: "NUL1",
    title: "NUL1 — Geçici Kolektif Tuval",
    description: "Bir gecelik kolektif iz: insanlık ve makinelerin 00:00'a kalan ortak tuvali.",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "NUL1 global collective chamber" }],
  },
  twitter: {
    card: "summary",
    title: "NUL1 — Geçici Kolektif Tuval",
    description: "Her iz gece yarısı silinir. Geriye tek bir kolektif eser kalır.",
    images: ["/api/og"],
  },
  icons: {
    icon: "/nul1-logo.png",
    apple: "/nul1-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05060a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "NUL1",
              url: "https://nul1.live",
              applicationCategory: "ArtApplication",
              operatingSystem: "Web",
              description: "Gece yarısı bireysel izleri silen anonim kolektif dijital tuval.",
              inLanguage: ["tr-TR", "en-US"],
            }),
          }}
        />
      </body>
    </html>
  );
}
