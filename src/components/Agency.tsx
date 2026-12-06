"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Label, Snow, Title } from "./Editorial";
import { useLeadModals } from "./LeadModalProvider";
import PlatformMarquee from "./PlatformMarquee";

const figures = [
  ["45", "M+", "Creator payouts delivered"],
  ["450", "+", "Vetted creators"],
  ["98.4", "%", "Campaign client retention"],
  ["40", "+", "Audience signals reviewed"],
];

export function AgencyStory({ page = false }: { page?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const el = ref.current!;
      el.querySelectorAll<HTMLElement>("[data-count]").forEach((counter) => {
        const end = Number(counter.dataset.count);
        const current = { value: 0 };
        counter.textContent = "0";
        gsap.to(current, {
          value: end,
          duration: 2.2,
          ease: "power3.out",
          scrollTrigger: { trigger: counter, start: "top 95%", once: true },
          onUpdate: () => {
            counter.textContent = current.value.toFixed(
              Number.isInteger(end) ? 0 : 1,
            );
          },
        });
      });
      const ridge = el.querySelector(".ridge");
      gsap.from(ridge, {
        yPercent: 22,
        scrollTrigger: {
          trigger: ridge,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      });
      return () => {
        el.querySelectorAll<HTMLElement>("[data-count]").forEach((counter) => {
          counter.textContent = counter.dataset.count!;
        });
      };
    });
    return () => media.revert();
  }, []);
  return (
    <section id="about" data-tone="night" ref={ref}>
      <div className="wrap story">
        <Label index="i">About DAN Services</Label>
        <Title page={page}>
          <span>We connect ambitious brands</span>
          <span>
            with creators who <em>shape</em> the
          </span>
          <span>conversations that matter.</span>
        </Title>
        <div className="story-copy" data-reveal>
          <p>
            Before we recommend a creator, we look at what keeps people
            watching, how they respond, and whether they trust the person behind
            the post.
          </p>
          <p>
            Our team handles the brief, negotiates rights, reviews disclosures
            and tracks what happens after a campaign goes live, from the first
            view to the final sale.
          </p>
          {!page && (
            <Link className="text-link" href="/about">
              Our agency <span>→</span>
            </Link>
          )}
        </div>
        {page && (
          <div className="principles">
            <h2>How we work</h2>
            {[
              [
                "Creator sourcing",
                "We check audience quality, follower authenticity, retention and sentiment before making a match.",
              ],
              [
                "Release strategy",
                "We coordinate YouTube integrations with Instagram Reels and plan posting times around audience habits.",
              ],
              [
                "Contracts and disclosure",
                "Creators and brands agree on fees, exclusivity and usage rights up front. We review each placement for FTC disclosure and brand safety.",
              ],
              [
                "Attribution",
                "We use tracking links, promo codes and conversion lift studies to measure incremental revenue and guide future partnerships.",
              ],
            ].map(([name, copy]) => (
              <div key={name}>
                <h3>{name}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        )}
        <div className="signature">
          <span>DAN Services</span>Influencer marketing agency
        </div>
        <div className="headline-stat">
          <div>
            <span data-count="1.2">1.2</span>
            <em>B+</em>
          </div>
          <p>
            Total impressions generated across creator campaigns on YouTube,
            Instagram, X and LinkedIn.
          </p>
        </div>
        <div className="figures">
          {figures.map(([n, unit, label], i) => (
            <div key={label}>
              <div>
                {i === 0 ? "$" : ""}
                <span data-count={n}>{n}</span>
                {unit}
              </div>
              {label}
            </div>
          ))}
        </div>
      </div>
      <div className="ridge">
        <Image src="/alpine/ridge.webp" alt="" fill sizes="100vw" />
      </div>
    </section>
  );
}

const groups = [
  {
    title: "Brands",
    label: "For marketing teams",
    copy: "Find the people your customers already listen to.",
    rows: [
      ["Audience fit", "Meet creators whose audiences match your brief."],
      [
        "Creative direction",
        "Build a story around how people use your product.",
      ],
      ["Measurement", "Follow views, conversions and return on ad spend."],
    ],
  },
  {
    title: "Creators",
    label: "For independent voices",
    copy: "Work with brands you’d recommend to your audience.",
    rows: [
      ["Partnerships", "Get matched with briefs that suit your niche."],
      ["Representation", "Negotiate clear fees, usage rights and exclusivity."],
      ["Payments", "Set milestones and protect payouts through escrow."],
    ],
  },
];

export function Partnerships() {
  const ref = useRef<HTMLElement>(null);
  const { openBrandModal, openCreatorModal } = useLeadModals();
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      ref.current?.querySelectorAll("h2").forEach((el, i) => {
        gsap.fromTo(
          el,
          { xPercent: i ? 9 : -9 },
          {
            xPercent: i ? -7 : 7,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    });
    return () => media.revert();
  }, []);
  return (
    <section id="partnerships" ref={ref}>
      <div className="partners">
        {groups.map((group, i) => (
          <div
            className="partner"
            key={group.title}
            data-tone={i ? "light" : "night"}
            data-section="partnerships"
          >
            {!i && <Snow />}
            <h2>
              <em>{group.title}</em>
            </h2>
            <p className="eyebrow">{group.label}</p>
            <h3 data-reveal>{group.copy}</h3>
            <dl data-reveal>
              {group.rows.map(([label, copy]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{copy}</dd>
                </div>
              ))}
            </dl>
            <button
              className="text-link"
              onClick={i ? openCreatorModal : () => openBrandModal()}
            >
              {i ? "Apply as Creator" : "Launch Campaign"}{" "}
              <span aria-hidden>→</span>
            </button>
          </div>
        ))}
      </div>
      <PlatformMarquee />
    </section>
  );
}
