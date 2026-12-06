"use client";

import Image from "next/image";
import { useState } from "react";
import { Label, Title } from "./Editorial";
import { useScrollSelection } from "./useScrollSelection";

const services = [
  {
    id: 1,
    title: "YouTube Sponsorships & Dedicated Integrations",
    description:
      "High-converting 60-90s dedicated segments and integrated sponsorships with verified creators boasting 80%+ audience retention.",
    deliverables: [
      "60-90s Dedicated Segment",
      "Pinned Comment & Description Link",
      "Usage Rights (60 Days)",
    ],
    cpm: "$20 – $35 CPM",
  },
  {
    id: 2,
    title: "Reels Viral Blitz",
    description:
      "Coordinated short videos across dozens of creators, with different opening hooks and shared sounds.",
    deliverables: [
      "Custom Hook Testing",
      "Paid Reels Usage Rights",
      "Sound Trend Seeding",
    ],
    cpm: "$8 – $16 CPM",
  },
  {
    id: 3,
    title: "B2B & Founder Authority on X & LinkedIn",
    description:
      "High-signal narrative shaping and thought leadership campaigns designed to drive enterprise conversions, pipeline, and talent attraction.",
    deliverables: [
      "Viral Thread Architecture",
      "Founder Quote Retweets",
      "LinkedIn Newsletter Feature",
    ],
    cpm: "$45 – $80 CPM",
  },
  {
    id: 4,
    title: "Performance UGC for Meta & Google Ads",
    description:
      "Raw, authentic creator video assets engineered specifically for paid acquisition teams with hook-rate optimization.",
    deliverables: [
      "3x Hook Variations per Video",
      "Direct Response CTA Outros",
      "Full Raw B-Roll Access",
    ],
    cpm: "$3.50 – $6.50 CPC",
  },
  {
    id: 5,
    title: "FTC Compliance & Ironclad Contracting",
    description:
      "End-to-end legal clearance, exclusivity clauses, perpetual digital rights negotiation, and automated escrow payout protection.",
    deliverables: [
      "FTC / Clear Disclosure Auditing",
      "Strict Exclusivity Windows",
      "Milestone-Based Escrow",
    ],
    cpm: "Contract review",
  },
  {
    id: 6,
    title: "Real-Time Attribution & ROAS Telemetry",
    description:
      "Proprietary multi-touch tracking, creator promo code governance, and incrementality lift testing to measure true revenue impact.",
    deliverables: [
      "UTM & Server-Side Pixel Tracking",
      "Incrementality Lift Report",
      "Live Client Dashboard",
    ],
    cpm: "Live 24/7 Portal",
  },
];

const creatorTiers = [
  {
    tier: "Nano Creators",
    reach: "10K – 50K Followers",
    engagement: "6.5% – 11.2% Avg Engagement",
    pricing: "$500 – $2,500 / post",
    useCase:
      "Grassroots community trust, hyper-niche hyper-local conversion, massive authentic comment sentiment.",
    bestFor: "D2C launches, early adopter acquisition, niche B2B tools.",
  },
  {
    tier: "Micro Creators",
    reach: "50K – 250K Followers",
    engagement: "4.2% – 7.8% Avg Engagement",
    pricing: "$2,500 – $8,500 / integration",
    useCase:
      "The sweet spot of high ROI, dependable reach, and audience intimacy with strong CPM efficiency.",
    bestFor: "Scalable performance marketing, SaaS trials, app installs.",
  },
  {
    tier: "Macro Creators",
    reach: "250K – 1M Followers",
    engagement: "2.8% – 5.1% Avg Engagement",
    pricing: "$8,500 – $30,000 / deal",
    useCase:
      "Broad cultural awareness, instant social proof, mass category authority, and multi-channel reach.",
    bestFor: "Product launches, funding announcements, viral momentum.",
  },
  {
    tier: "Celebrity & A-List",
    reach: "1M+ Followers",
    engagement: "1.9% – 4.0% Avg Engagement",
    pricing: "$30,000+ / campaign",
    useCase:
      "Mainstream cultural dominance, nationwide PR pickups, brand-defining partnerships.",
    bestFor: "Flagship global brand campaigns, Super Bowl alternatives.",
  },
];

const views = [
  ["First light", "A story inside a longer watch."],
  ["Morning mist", "Short films with a shared rhythm."],
  ["High noon", "A founder’s point of view."],
  ["Golden hour", "From creator footage to paid media."],
  ["Blue hour", "Clear terms before the first post."],
  ["After dark", "From the first click to the final sale."],
];

function WindowScene({ index }: { index: number }) {
  return (
    <span aria-hidden="true" className={"scene scene-" + index}>
      <Image
        src={
          index === 1 || index === 2 || index === 4
            ? "/alpine/ridge.webp"
            : "/alpine/alpenglow.webp"
        }
        alt=""
        fill
        sizes="(max-width:759px) 90vw, 36vw"
      />
      <Image
        src="/alpine/spruce.webp"
        className="sill-trees"
        alt=""
        fill
        sizes="(max-width:759px) 90vw, 36vw"
      />
    </span>
  );
}

export default function ServicesGrid({ page = false }: { page?: boolean }) {
  const [tiers, setTiers] = useState(false);
  const { list, active, select, preview } = useScrollSelection(
    tiers ? creatorTiers.length : services.length,
  );
  return (
    <section className="services section-pad" id="services" data-tone="light">
      <div className="wrap">
        <Label index="ii">Services</Label>
        <div className="section-head">
          <Title page={page}>
            <span>
              Choose your <em>approach.</em>
            </span>
          </Title>
          <p>
            Start with a single integration or plan a full campaign, from
            creator selection to performance reporting.
          </p>
        </div>
        <div className="tabs">
          {["Agency capabilities", "Creator tiers & pricing"].map((name, i) => (
            <button
              key={name}
              aria-pressed={tiers === !!i}
              onClick={() => {
                setTiers(!!i);
                select(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="service-layout">
          <div ref={list}>
            {(tiers ? creatorTiers : services).map((s, i) => {
              const tier = "tier" in s;
              return (
                <button
                  key={i}
                  className="service-row"
                  {...preview(i)}
                  onClick={() => select(i)}
                  aria-pressed={active === i}
                >
                  <span className="window mobile-view">
                    <WindowScene index={i} />
                  </span>
                  <span className="row-content">
                    <span className="number">0{i + 1}</span>
                    <span className="service-name">
                      {tier ? s.tier : s.title}
                    </span>
                    <span className="price">{tier ? s.pricing : s.cpm}</span>
                    <em>{tier ? s.reach : views[i][1]}</em>
                    <span className="details">
                      {tier ? s.useCase + " " + s.bestFor : s.description}
                    </span>
                    <span className="deliverables">
                      {tier ? s.engagement : s.deliverables.join("  ·  ")}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <figure className="sticky-view">
            <div className="window">
              {views.map(([view], i) => (
                <span className="pane" key={view} data-active={active === i}>
                  <WindowScene index={i} />
                </span>
              ))}
            </div>
            <figcaption>
              <em>{views[active][0]}</em>
              <span className="micro">View 0{active + 1}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
