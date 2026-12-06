import PageShell from "@/components/PageShell";
import Hero from "@/components/Hero";
import { AgencyStory, Partnerships } from "@/components/Agency";
import ROICalculator from "@/components/ROICalculator";
import TalentRoster from "@/components/TalentRoster";
import CampaignShowcase from "@/components/CampaignShowcase";
import ServicesGrid from "@/components/ServicesGrid";

export default function Home() {
  return (
    <PageShell>
      <main>
        <Hero />
        <AgencyStory />
        <ServicesGrid />
        <Partnerships />
        <CampaignShowcase />
        <TalentRoster />
        <ROICalculator />
      </main>
    </PageShell>
  );
}
