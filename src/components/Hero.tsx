"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PLATFORM_LABELS } from "@/lib/platforms";
import "./hero.css";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useLeadModals } from "@/components/LeadModalProvider";

gsap.registerPlugin(ScrollTrigger);

const ClientHero = dynamic(() => import("@/components/ClientHero"), {
  ssr: false,
});

// The 3D hero pulls a ~240KB three.js bundle. It requires a capable device
// (>=4 CPU cores). Desktops load it immediately; phones load it too but the
// chunk isn't even requested until the page has gone idle, so first paint
// and LCP never compete with it. Low-core devices never load it at all.
const SMALL_SCREEN = "(max-width: 767px)";

function subscribeToScreen(cb: () => void) {
  const mq = window.matchMedia(SMALL_SCREEN);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getCoresCapable() {
  return navigator.hardwareConcurrency >= 4;
}

function getIsPhone() {
  return window.matchMedia(SMALL_SCREEN).matches;
}

// A tiny external store for "the page is idle now". Exposed through
// useSyncExternalStore so no state is set inside an effect.
const idle3D = {
  value: false,
  started: false,
  listeners: new Set<() => void>(),
  start() {
    if (this.started || typeof window === "undefined") return;
    this.started = true;
    const done = () => {
      this.value = true;
      this.listeners.forEach((l) => l());
    };
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(done, { timeout: 3000 });
    } else {
      window.setTimeout(done, 2000);
    }
  },
  subscribe(listener: () => void) {
    idle3D.listeners.add(listener);
    return () => idle3D.listeners.delete(listener);
  },
};

export default function Hero() {
  const { openBrandModal } = useLeadModals();
  const coresCapable = useSyncExternalStore(
    subscribeToScreen,
    getCoresCapable,
    () => false,
  );
  const isPhone = useSyncExternalStore(
    subscribeToScreen,
    getIsPhone,
    () => false,
  );
  const isIdle = useSyncExternalStore(
    idle3D.subscribe,
    () => idle3D.value,
    () => false,
  );

  useEffect(() => {
    idle3D.start();
  }, []);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        // One unit is the entire sticky travel. Every layer seeks both ways.
        const descent = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
        descent
          .to(".opening-meta", { autoAlpha: 0, y: 12, duration: 0.13 }, 0)
          .to(".opening-copy", { autoAlpha: 0, y: -40, duration: 0.18 }, 0.025)
          .to(
            ".opening-title",
            { autoAlpha: 0, yPercent: -42, duration: 0.245 },
            0.115,
          )
          .to(".summit", { yPercent: -6, scale: 1.05, duration: 1 }, 0)
          .to(".high-mist", { yPercent: -35, scale: 1.18, duration: 1 }, 0)
          .to(".blue-hour", { opacity: 1, duration: 0.74 }, 0.16)
          .to(".stars", { opacity: 0.74, yPercent: -6, duration: 0.84 }, 0.1)
          .to(
            ".foothill",
            { yPercent: -60, opacity: 0.38, duration: 0.8 },
            0.06,
          )
          .to(
            ".village",
            { yPercent: -65, duration: 0.86, ease: "power1.out" },
            0.08,
          )
          .to(".village", { opacity: 1, duration: 0.22 }, 0.25)
          .to(".veil", { opacity: 0.96, duration: 0.3 }, 0.08)
          .to(
            ".veil-west",
            { xPercent: -62, duration: 0.52, ease: "sine.inOut" },
            0.31,
          )
          .to(
            ".veil-east",
            { xPercent: 65, duration: 0.52, ease: "sine.inOut" },
            0.31,
          )
          .to(".veil", { opacity: 0.14, duration: 0.4 }, 0.43)
          .to(
            ".lit-windows",
            { opacity: 1, duration: 0.145, stagger: 0.065 },
            0.41,
          )
          .to(".lamplight", { opacity: 1, duration: 0.3 }, 0.5)
          .to(".spruces", { yPercent: -81, duration: 0.8 }, 0.2)
          .to(".nightfall", { opacity: 1, duration: 0.4 }, 0.6)
          .to(".night-caption", { autoAlpha: 1, y: 0, duration: 0.23 }, 0.67);
      },
      root,
    );
    return () => media.revert();
  }, []);

  return (
    <section id="hero" ref={root} data-tone="night">
      <div className="stage" data-ambient>
        <div className="landscape" aria-hidden="true">
          <div className="summit">
            <Image
              src="/alpine/alpenglow.webp"
              alt=""
              fill
              preload
              sizes="(max-width: 760px) 200vw, 100vw"
            />
          </div>
          <div className="high-mist">
            <Image
              loading="eager"
              src="/alpine/mist.webp"
              alt=""
              fill
              sizes="110vw"
            />
          </div>
          <div className="foothill">
            <Image
              loading="eager"
              src="/alpine/mist.webp"
              alt=""
              fill
              sizes="110vw"
            />
          </div>
          {coresCapable && (!isPhone || isIdle) && <ClientHero />}
          <div className="blue-hour" />
          <div className="stars" />
          <div className="village">
            <Image
              className="unlit"
              src="/alpine/lodge.webp"
              alt=""
              fill
              sizes="(max-width: 760px) 200vw, 100vw"
            />
            {/* Feather the light around the glass, leaving the forest in shadow.
                Coordinates are percentages of the lodge artwork at every size. */}
            {[
              [56.9, 61, 5.7, 21],
              [49.5, 63, 4.1, 13],
              [64.3, 63, 4.1, 13],
              [84.8, 62, 2.1, 6],
              [92.7, 53, 2.3, 6],
              [96.8, 62, 2.1, 6],
            ].map(([x, y, rx, ry]) => (
              <Image
                key={x}
                className="lit-windows"
                src="/alpine/lodge.webp"
                alt=""
                fill
                sizes="(max-width: 760px) 200vw, 100vw"
                style={{
                  clipPath: `inset(${y - ry}% ${100 - x - rx}% ${100 - y - ry}% ${x - rx}%)`,
                  maskImage: `radial-gradient(ellipse ${rx}% ${ry}% at ${x}% ${y}%, black 62%, transparent)`,
                }}
              />
            ))}
            <div className="lamplight" />
          </div>
          {["west", "east"].map((side) => (
            <div key={side} className={"veil veil-" + side}>
              <Image
                loading="eager"
                src="/alpine/mist.webp"
                alt=""
                fill
                sizes="110vw"
              />
            </div>
          ))}
          <div className="spruces">
            <Image src="/alpine/spruce.webp" alt="" fill sizes="110vw" />
          </div>
          <div className="nightfall" />
        </div>
        <div className="opening-title">
          <p className="micro">
            DAN Services <span>·</span> Influencer marketing
          </p>
          <h1>
            <span className="mask">
              <span>Influence beyond</span>
            </span>{" "}
            <span className="mask">
              <em>the ordinary.</em>
            </span>
          </h1>
        </div>
        <div className="opening-copy">
          <div>
            <p>
              We bring brands and creators together to tell stories that turn
              attention into action.
            </p>
            <button className="text-link" onClick={() => openBrandModal()}>
              Launch Campaign <span>→</span>
            </button>
          </div>
        </div>
        <div className="opening-meta micro">
          <div>
            {PLATFORM_LABELS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <span className="descend">Descend</span>
        </div>
        <div className="night-caption">
          <p className="eyebrow">DAN Services</p>
          <p>
            Where brands meet
            <br />
            the voices that <em>move culture.</em>
          </p>
        </div>
      </div>
    </section>
  );
}
