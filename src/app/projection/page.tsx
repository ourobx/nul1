import type { Metadata } from "next";
import Nul1Experience from "@/components/Nul1Experience";

export const metadata: Metadata = {
  title: "Live Projection",
  description: "NUL1 ambient exhibition mode for museums, stages and projection installations.",
};

export default function ProjectionPage() {
  return <Nul1Experience locale="en" projection />;
}
