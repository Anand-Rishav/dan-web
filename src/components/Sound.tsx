"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createAlpineSound, type AlpineSound } from "@/lib/alpineSound";
import { descentId, lightStagger, lightStart, lodgeWindows } from "@/lib/alpineTimeline";

const SoundContext = createContext<{
  sound: AlpineSound | null;
  toggle: () => void;
  unavailable: boolean;
} | null>(null);

// Keep the opt-in across client navigations but always start a fresh visit silent.
export function SoundProvider({ children }: { children: ReactNode }) {
  const [sound, setSound] = useState<AlpineSound | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  function toggle() {
    if (sound) {
      setSound(null);
      return;
    }
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      const engine = createAlpineSound(context);
      setSound(engine);
      void context.resume().then(() => engine.chime(293.66)).catch(() => {
        setSound((current) => current === engine ? null : current);
      });
    } catch {
      void context?.close();
      setUnavailable(true);
    }
  }

  useEffect(() => {
    if (!sound) return;
    const visibility = () => {
      if (document.hidden) void sound.context.suspend();
      else void sound.context.resume().catch(() => setSound(null));
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      sound.stop();
    };
  }, [sound]);

  return (
    <SoundContext.Provider value={{ sound, toggle, unavailable }}>
      {children}
    </SoundContext.Provider>
  );
}

// Section accents stay in the same D major pentatonic scale as the lodge.
const sections = [
  [".headline-stat", 293.66], [".ridge", 440], ["#services", 369.99],
  ["#partnerships", 220], ["#case-studies", 293.66], ["#talent-roster", 440],
  ["#roi-calculator", 369.99], ["#footer", 293.66],
] as const;

function followScroll(sound: AlpineSound, root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let cues: number[][] = [];
  let start = 0, end = 0, footer = Infinity;
  let previous = scrollY, lastTime = performance.now(), lastCue = -Infinity;

  function update(reset = false) {
    const y = scrollY;
    const now = performance.now();
    const delta = y - previous;
    const jump = reset || Math.abs(delta) > innerHeight * 0.8;
    const speed = jump || reduced.matches ? 0 :
      Math.min(1, Math.abs(delta) / Math.max(12, now - lastTime));
    const progress = end > start ? Math.min(1, Math.max(0, (y - start) / (end - start))) : 0;
    const peak = end > start ? Math.max(0, 1 - Math.max(0, y - end) / innerHeight) : 0;
    const finale = Math.max(0, Math.min(1, (y - footer + innerHeight) / (innerHeight * 0.65)));
    const fog = Math.sin(Math.PI * progress);
    sound.mix(Math.max(peak, finale), Math.max(progress, finale), speed * (0.45 + fog * 0.55));

    if (!jump && !document.hidden && !root.inert) {
      for (const [position, pitch] of cues) {
        if ((previous < position) === (y < position)) continue;
        // Ignore repeated crossings from trackpad bounce or tiny reversals.
        if (Math.abs(position - lastCue) > 1) {
          sound.chime(pitch, delta < 0);
          lastCue = position;
        }
      }
    }
    if (Math.abs(y - lastCue) > 24) lastCue = -Infinity;
    previous = y;
    lastTime = now;
  }

  function measure() {
    const descent = root.querySelector("#hero") && ScrollTrigger.getById(descentId);
    start = descent?.start ?? 0;
    end = descent?.end ?? 0;
    cues = descent ? lodgeWindows.map(({ hz }, i) => [
      start + (lightStart + i * lightStagger) * (end - start), hz,
    ]) : [];
    for (const [selector, pitch] of sections) {
      const element = root.querySelector(selector);
      if (!element) continue;
      const top = element.getBoundingClientRect().top + scrollY;
      if (selector === "#footer") footer = top;
      cues.push([top - innerHeight * 0.76, pitch]);
    }
    update(true);
  }

  const onScroll = () => update();
  const syncDialog = () => sound.audible(!root.inert);
  const observer = new MutationObserver(syncDialog);
  observer.observe(root, { attributes: true, attributeFilter: ["inert"] });
  syncDialog();
  measure();
  ScrollTrigger.addEventListener("refresh", measure);
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    observer.disconnect();
    ScrollTrigger.removeEventListener("refresh", measure);
    window.removeEventListener("scroll", onScroll);
    sound.audible(false);
  };
}

export function SoundToggle() {
  const { sound, toggle, unavailable } = useContext(SoundContext)!;
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = button.current?.closest<HTMLElement>("#top");
    if (sound && root) return followScroll(sound, root);
  }, [sound]);

  return (
    <button
      ref={button}
      type="button"
      className="sound-toggle micro"
      aria-pressed={!!sound}
      disabled={unavailable}
      title={unavailable ? "Audio unavailable" : sound ? "Mute sound" : "Enable sound"}
      onClick={toggle}
    >
      <span className="sound-bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <span>Sound <span aria-hidden="true">{unavailable ? "N/A" : sound ? "On" : "Off"}</span></span>
    </button>
  );
}
