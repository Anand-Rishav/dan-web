// Observe the browser's real audio graph without changing the app or speakers.
import assert from "node:assert/strict";
import { chromium, firefox } from "playwright";

for (const [browserType, width] of [[chromium, 390], [firefox, 1280]]) {
  const browser = await browserType.launch();
  try {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: width === 390,
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      window.notes = [];
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (target, ...args) {
        if (target === this.context.destination) {
          window.output = this;
          window.meter = this.context.createAnalyser();
          connect.call(this, window.meter);
        }
        return connect.call(this, target, ...args);
      };
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        if (this.frequency.value > 50) window.notes.push(this.frequency.value);
        return start.apply(this, args);
      };
    });
    await page.goto(process.env.BASE_URL || "http://127.0.0.1:3000");
    await page.waitForSelector(".stage.in-view");
    const control = page.getByRole("button", { name: "Sound", exact: true });
    assert.equal(await control.getAttribute("aria-pressed"), "false");
    assert.equal(await page.evaluate(() => !!window.output), false);
    await control.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => {
      const samples = new Float32Array(window.meter.fftSize);
      window.meter.getFloatTimeDomainData(samples);
      return samples.some((value) => Math.abs(value) > 0.001);
    });
    assert.equal(await control.getAttribute("aria-pressed"), "true");

    const seek = async (progress) => {
      await page.evaluate((p) => {
        scrollTo(0, (document.querySelector("#hero").offsetHeight - innerHeight) * p);
      }, progress);
      await page.waitForTimeout(300);
    };
    await seek(0.39);
    await seek(0.45);
    await seek(0.51);
    await seek(0.45);
    await seek(0.39);
    const pitches = await page.evaluate(() => window.notes.filter((_, i) => i % 3 === 0).map(Math.round));
    assert.deepEqual(pitches, [294, 220, 294, 294, 220]);
    await seek(0);
    await page.locator(".opening-copy button").click();
    await page.waitForFunction(() => window.output.gain.value < 0.001);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => window.output.gain.value > 0.1);
    await control.click();
    await page.waitForFunction(() => window.output.context.state === "closed");
    assert.equal(await control.getAttribute("aria-pressed"), "false");
    assert.deepEqual(errors, []);
    console.log(browserType.name(), "passed silent start, keyboard, signal, scroll, dialog and mute checks.");
  } finally {
    await browser.close();
  }
}
