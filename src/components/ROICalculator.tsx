"use client";

import { useState, useMemo } from "react";
import { useLeadModals } from "@/components/LeadModalProvider";

import { Label, Title } from "./Editorial";

// Static option sets live at module scope so the useMemo below has stable
// references and does not need them as dependencies.
const platformOptions = [
  { label: "YouTube", value: "youtube" },

  { label: "Instagram", value: "instagram" },
  { label: "X / Twitter", value: "x" },
  { label: "LinkedIn", value: "linkedin" },
];

const nicheOptions = [
  { label: "SaaS & B2B", value: "saas", roasMultiplier: 1.15 },
  { label: "E-Commerce & D2C", value: "ecom", roasMultiplier: 1.25 },
  { label: "Gaming & Apps", value: "gaming", roasMultiplier: 1.1 },
  { label: "FinTech & Web3", value: "fintech", roasMultiplier: 1.3 },
  { label: "Health & Fitness", value: "fitness", roasMultiplier: 1.2 },
];

const goalOptions = [
  { label: "Direct Sales & Revenue", value: "sales" },
  { label: "App Installs & Growth", value: "app" },
  { label: "Brand Awareness Blitz", value: "awareness" },
  { label: "B2B Pipeline & Leads", value: "b2b" },
];

export default function ROICalculator({ page = false }: { page?: boolean }) {
  const { openBrandModal } = useLeadModals();
  const [budget, setBudget] = useState(35000);
  const [platforms, setPlatforms] = useState<string[]>([
    "youtube",
    "instagram",
  ]);
  const [niche, setNiche] = useState<string>("saas");
  const [goal, setGoal] = useState<string>("sales");

  const calculations = useMemo(() => {
    const selectedNicheObj =
      nicheOptions.find((n) => n.value === niche) || nicheOptions[0];

    const platformFactor = platforms.reduce((acc, p) => {
      switch (p) {
        case "youtube":
          return acc + 1.6;
        case "instagram":
          return acc + 1.4;
        case "x":
          return acc + 1.0;
        case "linkedin":
          return acc + 0.85;
        default:
          return acc;
      }
    }, 1.2);

    const goalFactor =
      goal === "sales"
        ? 0.85
        : goal === "app"
          ? 1.05
          : goal === "b2b"
            ? 0.75
            : 1.3;

    // Projected Impressions
    const baseImpressions = budget * 85 * (platformFactor / 2.5) * goalFactor;
    const impressionsLow = Math.round(baseImpressions * 0.8);
    const impressionsHigh = Math.round(baseImpressions * 1.25);

    // Estimated Reach (Unique)
    const reachLow = Math.round(impressionsLow * 0.72);
    const reachHigh = Math.round(impressionsHigh * 0.76);

    // Projected Conversions / Sales
    const conversionRate =
      goal === "sales"
        ? 0.024
        : goal === "app"
          ? 0.045
          : goal === "b2b"
            ? 0.018
            : 0.03;
    const clicksEst = reachLow * 0.035;
    const conversionsLow = Math.round(clicksEst * conversionRate);
    const conversionsHigh = Math.round(clicksEst * conversionRate * 1.7);

    // Expected ROAS
    const baseROAS = 3.6 * selectedNicheObj.roasMultiplier;
    const roasLow = (baseROAS * (platforms.length >= 2 ? 1.1 : 0.95)).toFixed(
      1,
    );
    const roasHigh = (parseFloat(roasLow) * 1.45).toFixed(1);

    // Creators Matched
    const avgCostPerCreator = 3500;
    const creatorsCount = Math.max(3, Math.round(budget / avgCostPerCreator));

    return {
      impressions: { low: impressionsLow, high: impressionsHigh },
      reach: { low: reachLow, high: reachHigh },
      conversions: { low: conversionsLow, high: conversionsHigh },
      roas: { low: roasLow, high: roasHigh },
      creators: creatorsCount,
    };
  }, [budget, platforms, niche, goal]);

  const togglePlatform = (value: string) => {
    setPlatforms((prev) =>
      prev.includes(value)
        ? prev.length > 1
          ? prev.filter((p) => p !== value)
          : prev
        : [...prev, value],
    );
  };

  const formatNumber = (num: number): string => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
    return num.toLocaleString("en-US");
  };

  const projections = [
    ["Projected impressions", calculations.impressions],
    ["Estimated reach", calculations.reach],
    ["Conversions", calculations.conversions],
  ] as const;
  return (
    <section
      id="roi-calculator"
      className="forecast section-pad"
      data-tone="light"
    >
      <div className="wrap forecast-grid">
        <div>
          <Label index="vi">ROI calculator</Label>
          <Title page={page}>
            <span>Plan your</span>
            <em>next campaign.</em>
          </Title>
          <p>
            Set your budget and choose where you want to reach people. We’ll
            estimate the audience, conversions and return on ad spend for your
            brief.
          </p>
          <dl>
            {[
              ["Emerging", "$5,000"],
              ["Growth", "$100,000"],
              ["Blitz", "$500,000+"],
            ].map(([title, amount]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{amount}</dd>
              </div>
            ))}
          </dl>
          <p className="note">
            These estimates use historical benchmarks. Actual results depend on
            the creators, content and timing of your campaign.
          </p>
        </div>
        <div className="calculator">
          <div className="budget">
            <label htmlFor="roi-budget" className="field-label">
              Campaign budget
            </label>
            <span aria-live="polite">${budget.toLocaleString("en-US")}</span>
          </div>
          <input
            id="roi-budget"
            type="range"
            min="5000"
            max="500000"
            step="5000"
            value={budget}
            aria-valuetext={"$" + budget.toLocaleString("en-US")}
            onChange={(e) => setBudget(Number(e.target.value))}
          />
          <div className="filters">
            <label>
              Industry
              <select value={niche} onChange={(e) => setNiche(e.target.value)}>
                {nicheOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Goal
              <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                {goalOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset>
            <legend className="field-label">Creator platforms</legend>
            <div className="options">
              {platformOptions.map((p) => (
                <button
                  key={p.value}
                  aria-pressed={platforms.includes(p.value)}
                  onClick={() => togglePlatform(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div aria-live="polite" aria-atomic="true">
            <dl>
              {projections.map(([label, range]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {formatNumber(range.low)} – {formatNumber(range.high)}
                  </dd>
                </div>
              ))}
              <div>
                <dt>Matched creators</dt>
                <dd>~{calculations.creators}</dd>
              </div>
            </dl>
            <div className="budget">
              <span className="field-label">Estimated ROAS</span>
              <span>
                {calculations.roas.low}x – {calculations.roas.high}x
              </span>
            </div>
          </div>
          <button
            className="pill solid"
            onClick={() => openBrandModal({ budget, platforms })}
          >
            Launch Campaign
            <span className="sr-only"> — Lock In This Campaign Strategy</span>
          </button>
        </div>
      </div>
    </section>
  );
}
