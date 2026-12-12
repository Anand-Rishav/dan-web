"use client";

import Link from "next/link";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useState, useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLeadModals } from "@/components/LeadModalProvider";
import { scrollToSection, stopScroll, startScroll } from "@/lib/scrollControl";
import { Wordmark } from "./Editorial";
import { SoundToggle } from "./Sound";

const links = [
  ["about", "About"],
  ["services", "Services"],
  ["partnerships", "Brands & Creators"],
  ["case-studies", "Campaigns"],
  ["talent-roster", "Talent"],
  ["roi-calculator", "ROI"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState({ id: "hero", light: false });
  const { openBrandModal } = useLeadModals();

  useEffect(() => {
    const triggers = Array.from(
      document.querySelectorAll<HTMLElement>("[data-tone]"),
      (el) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 38px",
          end: "bottom 38px",
          onToggle: (t) => {
            if (t.isActive)
              setSection({
                id: el.dataset.section || el.id,
                light: el.dataset.tone === "light",
              });
          },
        }),
    );
    const desktop = matchMedia("(min-width: 1000px)");
    const close = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => {
      triggers.forEach((t) => t.kill());
      desktop.removeEventListener("change", close);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    stopScroll();
    return () => startScroll();
  }, [open]);

  function items(mobile = false) {
    return links.map(([id, title], i) => (
      <a
        key={id}
        href={"/#" + id}
        aria-current={section.id === id ? "location" : undefined}
        style={{ animationDelay: i * 48 + 75 + "ms" }}
        onClick={(e) => {
          setOpen(false);
          if (location.pathname === "/") {
            e.preventDefault();
            if (mobile) requestAnimationFrame(() => scrollToSection("#" + id));
            else scrollToSection("#" + id);
          }
        }}
      >
        {mobile && <small aria-hidden="true">0{i + 1}</small>}
        {title}
      </a>
    ));
  }
  const homeLink = (lightBackground: boolean) => (
    <Link
      href="/"
      aria-label="DAN Services — home"
      onClick={() => setOpen(false)}
    >
      <Wordmark lightBackground={lightBackground} />
    </Link>
  );
  return (
    <>
      <nav
        className="masthead"
        data-glass={section.id === "hero"}
        data-light={section.light}
        aria-label="Main navigation"
      >
        {homeLink(section.light)}
        <div className="nav-links micro">{items()}</div>
        <SoundToggle />
        <button className="pill" onClick={() => openBrandModal()}>
          Launch Campaign
        </button>
        <button
          className="hamburger"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Toggle navigation menu"
        >
          <span />
          <span />
        </button>
      </nav>
      <Dialog
        id="mobile-menu"
        open={open}
        transition
        onClose={setOpen}
        className="menu"
        data-lenis-prevent
      >
        <DialogPanel>
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <div className="menu-top">
            {homeLink(false)}
            <button
              className="hamburger"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
            >
              <span />
              <span />
            </button>
          </div>
          <div className="menu-items">
            {items(true)}
            <button
              onClick={() => {
                setOpen(false);
                openBrandModal();
              }}
            >
              <small aria-hidden="true">07</small>Launch Campaign
            </button>
          </div>
          <a href="mailto:info@danservices.in">info@danservices.in</a>
        </DialogPanel>
      </Dialog>
    </>
  );
}
