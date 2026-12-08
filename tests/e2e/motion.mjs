// Run with a production preview. For Chrome on a USB-connected Android phone,
// forward its DevTools socket and reverse the preview port with adb first.
// CDP_URL=http://127.0.0.1:9222 BASE_URL=http://127.0.0.1:3000 npm run test:motion
import assert from "node:assert/strict";
import { chromium } from "playwright";

const endpoint = process.env.CDP_URL;
const browser = endpoint
  ? await chromium.connectOverCDP(endpoint)
  : await chromium.launch();
const context = endpoint
  ? browser.contexts()[0]
  : await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

try {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:3000");
  await page.waitForFunction(() => document.querySelector(".stage.in-view"));
  await page.evaluate(() => document.fonts.ready);
  // Give the idle-loaded cloud canvas time to initialize on capable phones.
  await page.waitForTimeout(3500);
  const result = await page.evaluate(async () => {
    const stage = document.querySelector(".stage");
    const distance = document.querySelector("#hero").offsetHeight - stage.offsetHeight;
    const canvas = stage.querySelector("canvas");
    const frames = [];
    const phases = [];
    const nextFrame = () => new Promise(requestAnimationFrame);
    const opacity = (selector) => Number(getComputedStyle(stage.querySelector(selector)).opacity);
    for (const reverse of [false, true]) {
      let previous = await nextFrame();
      const start = previous;
      while (previous - start < 5000) {
        const now = await nextFrame();
        frames.push(now - previous);
        previous = now;
        const progress = Math.min((now - start) / 5000, 1);
        scrollTo(0, distance * (reverse ? 1 - progress : progress));
      }
      await nextFrame();
      await nextFrame();
      phases.push([opacity(".opening-title"), opacity(".night-caption")]);
    }
    frames.sort((a, b) => a - b);
    return {
      viewport: [innerWidth, innerHeight],
      dpr: devicePixelRatio,
      cores: navigator.hardwareConcurrency,
      webGL: Boolean(canvas),
      travel: distance,
      phases,
      samples: frames.length,
      animationFrameHz: +(1000 * frames.length / frames.reduce((a, b) => a + b)).toFixed(1),
      p95IntervalMs: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
      intervalsOver50ms: frames.filter((t) => t > 50).length,
    };
  });
  console.log(JSON.stringify({ mode: endpoint ? "connected" : "emulated", ...result }, null, 2));
  assert.ok(result.travel > 0);
  assert.deepEqual(result.phases, [[0, 1], [1, 0]]);
  await page.locator("#services").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !document.querySelector(".stage.in-view, .stage canvas"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForFunction(() => {
    const hero = document.querySelector("#hero");
    return hero.offsetHeight === hero.querySelector(".stage").offsetHeight &&
      getComputedStyle(hero.querySelector(".opening-title")).opacity === "1" &&
      !hero.querySelector("canvas");
  });
  assert.deepEqual(errors, []);
  console.log("Passed forward, reverse, offscreen and reduced-motion checks.");
} finally {
  await page.close();
  await browser.close();
}
