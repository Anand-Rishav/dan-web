import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import ServicesGrid from "@/components/ServicesGrid";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Full-service influencer marketing capabilities: YouTube sponsorships, Reels blitzes, B2B thought leadership, performance UGC, FTC compliance, and ROAS telemetry.",
};

export default function ServicesPage() {
  return (
    <PageShell>
      <main>
        <ServicesGrid page />
      </main>
    </PageShell>
  );
}
