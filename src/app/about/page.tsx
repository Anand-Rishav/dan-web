import { AgencyStory } from "@/components/Agency";
import type { Metadata } from "next";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "About",
  description:
    "DAN SERVICES is an elite, full-service influencer marketing agency engineering cultural moments into measurable enterprise revenue.",
};

export default function AboutPage() {
  return (
    <PageShell>
      <main>
        <AgencyStory page />
      </main>
    </PageShell>
  );
}
