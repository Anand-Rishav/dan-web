import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import TalentRoster from "@/components/TalentRoster";

export const metadata: Metadata = {
  title: "Talent Roster",
  description:
    "Browse the curated DAN SERVICES roster of top-tier creators across multiple platforms and niches.",
};

export default function TalentRosterPage() {
  return (
    <PageShell>
      <main>
        <TalentRoster page />
      </main>
    </PageShell>
  );
}
