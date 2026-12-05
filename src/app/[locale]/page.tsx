import Nul1Experience from "@/components/Nul1Experience";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tr = locale === "tr";
  return {
    title: tr ? "Geçici Kolektif Tuval" : "Ephemeral Collective Canvas",
    description: tr
      ? "Anonim insan ve sentetik izlerin 24 saatlik kolektif tuvali."
      : "A 24-hour anonymous collective canvas for human and synthetic traces.",
    alternates: {
      canonical: `/${locale}`,
      languages: {
        "tr-TR": "/tr",
        "en-US": "/en",
      },
    },
  };
}

export default async function LiveCanvas({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <Nul1Experience locale={locale === "tr" ? "tr" : "en"} />;
}
