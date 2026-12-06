"use client";

import { useEffect } from "react";
import Lenis from "lenis";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { registerLenis } from "@/lib/scrollControl";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const lenis = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          wheelMultiplier: 1.1,
          touchMultiplier: 1.8,
          anchors: { offset: -64 },
          prevent: (node) => node.hasAttribute("data-headlessui-portal"),
        });
        registerLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => {
          if (!document.hidden) lenis.raf(time * 1000);
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          registerLenis(null);
        };
      },
    );

    // A section entering the viewport triggers its typography just once.
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("shown");
            reveal.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -5% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      el.classList.add("ready");
      reveal.observe(el);
    });
    const ambient = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.classList.toggle("in-view", entry.isIntersecting);
    });
    document
      .querySelectorAll("[data-ambient]")
      .forEach((el) => ambient.observe(el));
    const visibility = () =>
      document.documentElement.classList.toggle("asleep", document.hidden);
    document.addEventListener("visibilitychange", visibility);
    const resize = new ResizeObserver(() => ScrollTrigger.refresh());
    resize.observe(document.body);
    return () => {
      resize.disconnect();
      reveal.disconnect();
      ambient.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      document.documentElement.classList.remove("asleep");
      media.revert();
    };
  }, []);
  return null;
}
