import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import ROICalculator from "@/components/ROICalculator";

export const metadata: Metadata = {
  title: "ROI Calculator",
  description:
    "Estimate the potential impact of your influencer marketing campaign with the DAN SERVICES interactive ROI calculator.",
};

export default function ROICalculatorPage() {
  return (
    <PageShell>
      <main>
        <ROICalculator page />
      </main>
    </PageShell>
  );
}
