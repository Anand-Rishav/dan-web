"use client";

import { useState } from "react";
import { Label, Title } from "./Editorial";
import { scrollToSection } from "@/lib/scrollControl";
import Image from "next/image";
import Link from "next/link";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

interface Campaign {
  id: number;
  brand: string;
  category: string;
  creatorFleet: string;
  headline: string;
  deliverables: string[];
  results: {
    roas: string;
    impressions: string;
    conversions: string;
    highlight: string;
  };
  thumbnail: string;
  overview: string;
  platforms: string[];
}

const campaigns: Campaign[] = [
  {
    id: 1,
    brand: "Apex Legends (EA)",
    category: "Gaming & Esports",
    creatorFleet: "28 Top Gaming Streamers & YouTubers",
    headline: "Season Launch Creator Takeover",
    deliverables: [
      "Dedicated YouTube Integrations",
      "Twitch Drops Activation",
      "Reels Sound Trend Blitz",
    ],
    results: {
      roas: "+420% ROAS",
      impressions: "18.4M Organic Views",
      conversions: "320K New Player Installs",
      highlight: "#1 Trending on YouTube for 48 Hours",
    },
    thumbnail:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=500&fit=crop",
    overview:
      "Orchestrated a synchronized 48-hour launch blitz across 28 tier-1 gaming creators. By combining custom Twitch Drops with dedicated YouTube gameplay deep dives, we drove unprecedented viral velocity and record player acquisition.",
    platforms: ["YouTube", "Twitch", "Instagram"],
  },
  {
    id: 2,
    brand: "Shopify",
    category: "SaaS & Enterprise B2B",
    creatorFleet: "45 Founder & E-Commerce Influencers",
    headline: "Global Founder Narrative on X & LinkedIn",
    deliverables: [
      "Viral Thought Leadership Threads",
      "Executive Founder Interviews",
      "Interactive Store Teardowns",
    ],
    results: {
      roas: "5.4x Attributed Pipeline",
      impressions: "12.8M Targeted Views",
      conversions: "14,200 New Merchant Trials",
      highlight: "+85% Increase in Enterprise Inquiries",
    },
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop",
    overview:
      "Activated an elite network of tech founders, angel investors, and e-commerce moguls to publish authentic case studies explaining why high-volume brands migrate to Shopify Plus. The campaign generated viral traction among C-suite decision-makers.",
    platforms: ["X (Twitter)", "LinkedIn", "YouTube"],
  },
  {
    id: 3,
    brand: "NordVPN",
    category: "Consumer Tech & Security",
    creatorFleet: "60 Tech & Education Creators",
    headline: "High-Converting Dedicated Mid-Roll Blitz",
    deliverables: [
      "60s Custom Creative Mid-Rolls",
      "Pinned Affiliate Offers",
      "Shorts Repurposing",
    ],
    results: {
      roas: "+380% Direct ROAS",
      impressions: "24.5M Verified Views",
      conversions: "48,500 Subscriptions Sold",
      highlight: "Lowest CPA in Brand History ($14.20)",
    },
    thumbnail:
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=500&fit=crop",
    overview:
      "Replaced generic promo reads with bespoke narrative-driven sketches tailored to each creator's unique audience lore. Resulted in a 4.2x higher click-through rate compared to industry benchmarks.",
    platforms: ["YouTube", "Instagram", "LinkedIn"],
  },
  {
    id: 4,
    brand: "Notion",
    category: "Productivity & AI SaaS",
    creatorFleet: "35 Aesthetic & Workspace Creators",
    headline: "Reels Workspace Aesthetic Blitz",
    deliverables: [
      "Template Distribution Blitz",
      "Before/After Workflow Reels",
      "UGC Spark Ads Whitelisting",
    ],
    results: {
      roas: "+490% Attributed ROAS",
      impressions: "31.2M Video Views",
      conversions: "94,000 Template Downloads",
      highlight: "Top 3 Most Shared Productivity App on Instagram",
    },
    thumbnail:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=500&fit=crop",
    overview:
      "Tapped into the 'aesthetic desk setup' cultural trend. Creators shared downloadable Notion life-organizer templates directly in bio links, converting casual scrollers into lifetime software subscribers.",
    platforms: ["Instagram", "LinkedIn", "YouTube"],
  },
  {
    id: 5,
    brand: "Gymshark",
    category: "Athleisure & Fitness",
    creatorFleet: "20 Pro Athletes & Fitness Icons",
    headline: "Black Friday Direct-Response Campaign",
    deliverables: [
      "Athlete Workout Series",
      "Exclusive Early-Access Codes",
      "Instagram Stories Countdown",
    ],
    results: {
      roas: "6.1x E-Commerce ROAS",
      impressions: "45.0M Reach",
      conversions: "$2.4M Direct Attributed Revenue",
      highlight: "Sold Out Core Collection in 4 Hours",
    },
    thumbnail:
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&h=500&fit=crop",
    overview:
      "Timed exclusive athlete capsule codes across 20 high-energy fitness creators on Instagram and YouTube right at the drop hour. Created an online frenzy that generated over $2.4M in tracked revenue within 24 hours.",
    platforms: ["Instagram", "LinkedIn", "YouTube"],
  },
];

export default function CampaignShowcase({ page = false }: { page?: boolean }) {
  const [campaign, choose] = useState<Campaign | null>(null);
  return (
    <section
      id="case-studies"
      className="campaigns section-pad"
      data-tone="night"
      data-ambient
    >
      <div className="wrap campaign-grid">
        <div>
          <Label index="iv">Selected campaigns</Label>
          <Title page={page}>
            <span>Real creators,</span>
            <span>real stories,</span>
            <em>real impact.</em>
          </Title>
          <p data-reveal>
            From game launches to product tutorials, each campaign starts with a
            creator who knows what their audience will watch.
          </p>
          <blockquote data-reveal>
            Explore the brief, creative choices and results behind each
            partnership.
          </blockquote>
        </div>
        <div className="campaign-list">
          <p className="micro">Case studies</p>
          {campaigns.map((c, i) => (
            <button
              key={c.id}
              onClick={() => choose(c)}
              data-reveal
              style={{ animationDelay: i * 75 + "ms" }}
            >
              <span className="number">0{c.id}</span>
              <span>
                <span className="campaign-name">{c.brand}</span>
                <span>{c.results.conversions}</span>
              </span>
              <Image
                src={c.thumbnail}
                alt=""
                height={76}
                width={110}
                sizes="110px"
              />
              <span aria-hidden>↗</span>
            </button>
          ))}
        </div>
      </div>
      <Dialog
        open={!!campaign}
        onClose={() => choose(null)}
        className="overlay"
        data-lenis-prevent
      >
        <DialogPanel className="paper">
          <button
            aria-label="Close case study"
            className="close"
            onClick={() => choose(null)}
          >
            ×
          </button>
          {campaign && (
            <>
              <p className="micro">{campaign.category}</p>
              <DialogTitle>{campaign.brand}</DialogTitle>
              <p>
                <em>{campaign.headline}</em>
              </p>
              <Image
                src={campaign.thumbnail}
                width={800}
                height={500}
                sizes="(max-width:760px) 90vw, 620px"
                alt={campaign.brand + " campaign"}
              />
              <p>{campaign.overview}</p>
              <h3>Campaign results</h3>
              <ul>
                {Object.values(campaign.results).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <h3>Deliverables</h3>
              <p>{campaign.creatorFleet}</p>
              <ul>
                {campaign.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <Link
                className="text-link"
                href="/#roi-calculator"
                onClick={(e) => {
                  choose(null);
                  if (!page) {
                    e.preventDefault();
                    requestAnimationFrame(() =>
                      scrollToSection("#roi-calculator"),
                    );
                  }
                }}
              >
                Calculate your campaign ROI →
              </Link>
            </>
          )}
        </DialogPanel>
      </Dialog>
    </section>
  );
}
