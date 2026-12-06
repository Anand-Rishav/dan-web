import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import CampaignShowcase from "@/components/CampaignShowcase";

export const metadata: Metadata = {
  title: "Case Studies",
  description:
    "See how DAN SERVICES has helped brands achieve explosive growth through strategic creator partnerships across YouTube, Instagram, X, and LinkedIn.",
};

export default function CaseStudiesPage() {
  return (
    <PageShell>
      <main>
        <CampaignShowcase page />
      </main>
    </PageShell>
  );
}
