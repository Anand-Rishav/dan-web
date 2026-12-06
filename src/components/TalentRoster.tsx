"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useLeadModals } from "@/components/LeadModalProvider";
import { Label, Title } from "./Editorial";
import { useScrollSelection } from "./useScrollSelection";
import { PLATFORM_LABELS, platformValue } from "@/lib/platforms";

interface Creator {
  id: number;
  name: string;
  handle: string;
  avatar: string;
  verified: boolean;
  platforms: { name: string; followers: string }[];
  niche: string;
  engagementRate: number;
  avgViews: string;
  demographics: string;
  recentBrands: string[];
}

const creators: Creator[] = [
  {
    id: 1,
    name: "Alex Chen",
    handle: "@techpulse_alex",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=faces",
    verified: true,
    platforms: [
      { name: "YouTube", followers: "1.4M" },
      { name: "X / Twitter", followers: "620K" },
    ],
    niche: "Tech & AI",
    engagementRate: 6.4,
    avgViews: "340K / video",
    demographics: "68% Male, 22-38 yrs, US/UK/DE",
    recentBrands: ["Notion", "Linear", "Raycast", "Vercel"],
  },
  {
    id: 2,
    name: "Maria Garcia",
    handle: "@mariaglows",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=300&fit=crop&crop=faces",
    verified: true,
    platforms: [{ name: "Instagram", followers: "1.9M" }],
    niche: "D2C & Lifestyle",
    engagementRate: 8.1,
    avgViews: "850K / reel",
    demographics: "78% Female, 18-34 yrs, US/CA/AU",
    recentBrands: ["Glossier", "Gymshark", "Liquid I.V.", "Cider"],
  },
  {
    id: 3,
    name: "James Wilson",
    handle: "@jwilson_macro",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=faces",
    verified: true,
    platforms: [
      { name: "X / Twitter", followers: "780K" },
      { name: "LinkedIn", followers: "420K" },
    ],
    niche: "Finance & Web3",
    engagementRate: 5.2,
    avgViews: "180K / thread",
    demographics: "82% Professionals, 25-45 yrs, Global Fintech",
    recentBrands: ["Stripe", "Kraken", "Brex", "Carta"],
  },
  {
    id: 4,
    name: "Priya Patel",
    handle: "@priya_fitfuel",
    avatar:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&h=300&fit=crop&crop=faces",
    verified: true,
    platforms: [
      { name: "YouTube", followers: "950K" },
      { name: "Instagram", followers: "710K" },
    ],
    niche: "Fitness",
    engagementRate: 7.0,
    avgViews: "410K / video",
    demographics: "58% Female, 20-35 yrs, US/UK/IN",
    recentBrands: ["Gymshark", "MyProtein", "WHOOP", "Oura"],
  },
  {
    id: 5,
    name: "Marcus Vance",
    handle: "@vancegaming",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=faces",
    verified: true,
    platforms: [{ name: "YouTube", followers: "1.8M" }],
    niche: "Gaming",
    engagementRate: 8.9,
    avgViews: "1.2M / short",
    demographics: "74% Gen Z, 16-28 yrs, US/EU",
    recentBrands: ["Electronic Arts", "Razer", "Discord", "GFUEL"],
  },
  {
    id: 6,
    name: "Sophie Laurent",
    handle: "@sophieluxe",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop&crop=faces",
    verified: true,
    platforms: [{ name: "Instagram", followers: "2.4M" }],
    niche: "D2C & Lifestyle",
    engagementRate: 6.9,
    avgViews: "620K / reel",
    demographics: "72% Female, 22-38 yrs, US/FR/UK",
    recentBrands: ["Dior Beauty", "Shopify", "Revolve", "Anine Bing"],
  },
];

const trails = [
  [138, 130, "M333 285C291 241 292 176 237 177S181 127 138 130"],
  [346, 89, "M333 285Q341 242 367 230T381 172C364 142 337 160 346 89"],
  [521, 124, "M333 285C354 243 449 236 430 208S498 184 521 124"],
  [125, 314, "M333 285C277 306 288 372 221 340S167 303 125 314"],
  [527, 295, "M333 285Q355 304 406 270T474 279T527 295"],
  [405, 385, "M333 285C296 374 402 321 405 385"],
] as const;

function Network({
  creator,
  select,
  available,
}: {
  creator: Creator;
  select: (i: number) => void;
  available: Creator[];
}) {
  return (
    <div className="network">
      <div className="map">
        <Image
          src="/alpine/terrain.webp"
          alt=""
          fill
          sizes="(max-width:759px) 90vw, 54vw"
        />
        <svg viewBox="0 0 660 440" aria-hidden="true">
          {trails.map(([, , path], i) => (
            <path
              d={path}
              key={i}
              strokeDasharray="3 4"
              stroke="#536673"
              fill="none"
            />
          ))}
          <path
            key={creator.id}
            d={trails[creator.id - 1][2]}
            pathLength="1"
            className="route"
            fill="none"
            strokeWidth="3"
          />
          <circle cx="333" cy="285" r="6" fill="#b35018" />
          <text x="333" y="267" textAnchor="middle">
            DAN
          </text>
          <path d="M615 381l-6 20 6-5 6 5Z" fill="#1c2a33" />
        </svg>
        {available.map((person, i) => {
          const [x, y] = trails[person.id - 1];
          return (
            <button
              key={person.id}
              className="marker"
              style={{ left: x / 6.6 + "%", top: y / 4.4 + "%" }}
              aria-pressed={person === creator}
              onClick={() => select(i)}
            >
              {person.name}
            </button>
          );
        })}
      </div>
      <div className="map-data" aria-live="polite">
        <div>
          <p className="micro">Creator network</p>
          <p>{creator.name}</p>
        </div>
        <div>
          <p className="micro">Avg. views</p>
          <p>{creator.avgViews}</p>
        </div>
        <div>
          <p className="micro">Engagement</p>
          <p>{creator.engagementRate}%</p>
          <div
            className="bars"
            role="img"
            aria-label="Engagement across the roster"
          >
            {creators.map((c) => (
              <i
                key={c.id}
                style={{ height: c.engagementRate * 10 + "%" }}
                data-active={creator === c}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TalentRoster({ page = false }: { page?: boolean }) {
  const { openBrandModal } = useLeadModals();
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [nicheFilter, setNicheFilter] = useState<string>("all");
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);

  const bookCreator = (creator: Creator) => {
    openBrandModal({
      creatorName: creator.name,
      platforms: creator.platforms.map((p) => platformValue(p.name)),
    });
  };

  const filteredCreators = useMemo(() => {
    return creators.filter((creator) => {
      const platformMatch =
        platformFilter === "all" ||
        creator.platforms.some((p) =>
          p.name.toLowerCase().includes(platformFilter),
        );
      const nicheMatch =
        nicheFilter === "all" || creator.niche.toLowerCase() === nicheFilter;
      return platformMatch && nicheMatch;
    });
  }, [platformFilter, nicheFilter]);

  const { list, active, select, preview } = useScrollSelection(
    filteredCreators.length,
  );
  const current = filteredCreators[active];
  const niches = [...new Set(creators.map((c) => c.niche))];
  return (
    <section
      id="talent-roster"
      data-tone="light"
      className="talent section-pad"
    >
      <div className="wrap">
        <Label index="v">Talent roster</Label>
        <div className="section-head">
          <Title page={page}>
            <span>Discover the</span>
            <em>right voices.</em>
          </Title>
          <p>
            Explore our creator network by platform and specialty. Select a name
            to see their audience and past partnerships.
          </p>
        </div>
        <div className="filters">
          <label>
            Platform
            <select
              value={platformFilter}
              onChange={(e) => {
                setPlatformFilter(e.target.value);
                select(0);
              }}
            >
              <option value="all">All Platforms</option>
              {PLATFORM_LABELS.map((p) => (
                <option key={p} value={platformValue(p)}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label>
            Niche
            <select
              value={nicheFilter}
              onChange={(e) => {
                setNicheFilter(e.target.value);
                select(0);
              }}
            >
              <option value="all">All Niches</option>
              {niches.map((n) => (
                <option key={n} value={n.toLowerCase()}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="roster">
          <div ref={list}>
            {filteredCreators.map((c, i) => (
              <div
                className="creator"
                key={c.id}
                {...preview(i)}
                data-active={c === current}
              >
                <div className="bio">
                  <Image
                    alt=""
                    src={c.avatar}
                    width={56}
                    height={56}
                    sizes="56px"
                  />
                  <div>
                    <h3>
                      <button
                        aria-pressed={current === c}
                        onClick={() => select(i)}
                      >
                        {c.name}
                      </button>
                    </h3>
                    <p>
                      {c.niche} · {c.engagementRate}% engagement
                    </p>
                  </div>
                </div>
                <p>
                  {c.platforms
                    .map((p) => p.name + " " + p.followers)
                    .join("  ·  ")}
                </p>
                <div className="actions">
                  <button onClick={() => setSelectedCreator(c)}>
                    View Profile
                  </button>
                  <button onClick={() => bookCreator(c)}>Book Creator</button>
                </div>
              </div>
            ))}
          </div>
          {current ? (
            <Network
              creator={current}
              select={select}
              available={filteredCreators}
            />
          ) : (
            <div role="status">
              No creators match your selected filters.{" "}
              <button
                className="text-link"
                onClick={() => {
                  setPlatformFilter("all");
                  setNicheFilter("all");
                  select(0);
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
      <Dialog
        open={!!selectedCreator}
        onClose={() => setSelectedCreator(null)}
        className="overlay"
        data-lenis-prevent
      >
        <DialogPanel className="paper">
          <button
            className="close"
            onClick={() => setSelectedCreator(null)}
            aria-label="Close profile"
          >
            ×
          </button>
          {selectedCreator && (
            <>
              <Image
                src={selectedCreator.avatar}
                alt=""
                width={84}
                height={84}
                sizes="84px"
                className="rounded-full"
              />
              <DialogTitle>{selectedCreator.name}</DialogTitle>
              <p>
                {selectedCreator.handle} · {selectedCreator.niche}
              </p>
              <p>{selectedCreator.demographics}</p>
              <ul>
                {selectedCreator.platforms.map((p) => (
                  <li key={p.name}>
                    {p.name} · {p.followers} followers
                  </li>
                ))}
                <li>{selectedCreator.avgViews} on average</li>
                <li>{selectedCreator.engagementRate}% verified engagement</li>
              </ul>
              <h3>Past partnerships</h3>
              <p>{selectedCreator.recentBrands.join(", ")}</p>
              <button
                className="pill solid"
                onClick={() => {
                  setSelectedCreator(null);
                  bookCreator(selectedCreator);
                }}
              >
                Inquire for campaign
              </button>
            </>
          )}
        </DialogPanel>
      </Dialog>
    </section>
  );
}
