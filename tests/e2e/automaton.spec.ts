// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { inflateSync } from "node:zlib";
import type { Page } from "@playwright/test";
import { expect, test } from "./api.ts";

/**
 * The growth itself ends within WCAG's five seconds (settings.test.ts checks it). It starts after
 * the load event, which comes late when every test runs at once, so this leaves room for that.
 */
const GROWN_WITHIN = 12000;
/** Screenshot pixels this close to the band's edge can show the page behind it. */
const EDGE = 4;

interface Share {
  /** Pixels clearly brighter than the darkest pixel of their column: lit cells. */
  readonly lit: number;
  /** Pixels redder than they are blue: cells a flip changed, drawn in orange. */
  readonly orange: number;
}

/**
 * The band as on screen: a screenshot of the window, cut to the band, so the composited layers
 * of the growth are captured as the browser shows them.
 */
async function shot(page: Page): Promise<Buffer> {
  const clip = await page.locator(".automaton-stage").boundingBox();
  if (!clip) throw new Error("The band has no box");
  return page.screenshot({ clip });
}

interface Pixels {
  readonly width: number;
  readonly height: number;
  readonly channels: number;
  readonly data: Uint8Array;
}

/**
 * Decodes a Playwright screenshot: an 8-bit, non-interlaced RGB or RGBA PNG. Decoding here rather
 * than in the page keeps the measurement independent of how busy the page is.
 */
function decodePng(png: Buffer): Pixels {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const channels = png[25] === 6 ? 4 : png[25] === 2 ? 3 : 0;
  if (png[24] !== 8 || channels === 0 || png[28] !== 0) throw new Error("Not a screenshot PNG");
  const chunks: Buffer[] = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    if (png.toString("ascii", at + 4, at + 8) === "IDAT") {
      chunks.push(png.subarray(at + 8, at + 8 + length));
    }
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(chunks));
  const stride = width * channels;
  const data = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? (data[y * stride + x - channels] ?? 0) : 0;
      const up = y > 0 ? (data[(y - 1) * stride + x] ?? 0) : 0;
      const upLeft = x >= channels && y > 0 ? (data[(y - 1) * stride + x - channels] ?? 0) : 0;
      let predicted = 0;
      if (filter === 1) predicted = left;
      else if (filter === 2) predicted = up;
      else if (filter === 3) predicted = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - upLeft;
        const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - upLeft)];
        predicted = a <= b && a <= c ? left : b <= c ? up : upLeft;
      }
      data[y * stride + x] = ((raw[y * (stride + 1) + 1 + x] ?? 0) + predicted) & 255;
    }
  }
  return { width, height, channels, data };
}

/** Screenshots the band and measures the part from `from` to `to` of its width. */
async function measure(page: Page, from: number, to: number): Promise<Share> {
  const { width, height, channels, data } = decodePng(await shot(page));
  const at = (x: number, y: number) => (y * width + x) * channels;
  const luminance = (i: number) =>
    0.2126 * (data[i] ?? 0) + 0.7152 * (data[i + 1] ?? 0) + 0.0722 * (data[i + 2] ?? 0);
  let lit = 0;
  let orange = 0;
  let total = 0;
  const right = Math.min(width - EDGE, Math.floor(to * width));
  for (let x = Math.max(EDGE, Math.floor(from * width)); x < right; x++) {
    let darkest = 255;
    for (let y = EDGE; y < height - EDGE; y++) darkest = Math.min(darkest, luminance(at(x, y)));
    for (let y = EDGE; y < height - EDGE; y++) {
      const i = at(x, y);
      total++;
      if (luminance(i) > darkest + 25) lit++;
      if ((data[i] ?? 0) > (data[i + 2] ?? 0) + 30) orange++;
    }
  }
  return { lit: lit / total, orange: orange / total };
}

/** Whether this browser can animate elements; without Web Animations the band shows its still. */
async function canAnimate(page: Page): Promise<boolean> {
  return page.evaluate(() => "animate" in Element.prototype);
}

test("the band ends grown in every browser, animated or as the still", async ({ page }) => {
  await page.goto("/");
  const band = page.locator(".automaton");
  const end = (await canAnimate(page)) ? "done" : "still";
  await expect(band).toHaveAttribute("data-band", end, { timeout: GROWN_WITHIN });
  // The last frame can reach the screen a moment after the state changes.
  await expect.poll(async () => (await measure(page, 0.5, 1)).lit).toBeGreaterThan(0.15);
  expect((await measure(page, 0.5, 1)).orange).toBe(0);
  // Grown means it no longer moves: two screenshots a moment apart are the same.
  const first = await shot(page);
  await page.waitForTimeout(400);
  expect((await shot(page)).equals(first)).toBe(true);
});

test("the band grows from one cell, left to right", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot animate elements");
  const band = page.locator(".automaton");
  await expect(band).toHaveAttribute("data-band", "running");
  const early = await measure(page, 0.85, 1);
  expect(early.lit).toBeLessThan(0.01);
  await expect(band).toHaveAttribute("data-band", "done", { timeout: GROWN_WITHIN });
  await expect.poll(async () => (await measure(page, 0.85, 1)).lit).toBeGreaterThan(0.15);
});

test("with reduced motion the band is a still frame, and nothing is drawn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".automaton-poster")).toBeVisible();
  await expect(page.locator(".automaton canvas")).toHaveCount(0);
  expect((await measure(page, 0.5, 1)).lit).toBeGreaterThan(0.15);
  const first = await shot(page);
  await page.waitForTimeout(600);
  expect((await shot(page)).equals(first)).toBe(true);
  await expect(page.locator(".automaton")).toHaveAttribute("data-band", "idle");
});

test("the band pauses off screen and finishes when it is back", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot animate elements");
  const band = page.locator(".automaton");
  await expect(band).toHaveAttribute("data-band", "running");
  await page.locator("#education").scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-band", "paused");
  await page.locator("#name").scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-band", "done", { timeout: GROWN_WITHIN });
});

test("a later page in the same tab shows the grown band at once", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot animate elements");
  await expect(page.locator(".automaton")).toHaveAttribute("data-band", "done", {
    timeout: GROWN_WITHIN,
  });
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { bandStates: seen });
    new MutationObserver(() => {
      const state = document.querySelector(".automaton")?.getAttribute("data-band");
      if (state && seen.at(-1) !== state) seen.push(state);
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-band"] });
  });
  await page.goto("/de/");
  await expect(page.locator("html")).toHaveAttribute("data-automaton", "grown");
  await expect(page.locator(".automaton")).toHaveAttribute("data-band", "done");
  const states = await page.evaluate(
    () => (window as unknown as { bandStates: string[] }).bandStates,
  );
  expect(states).not.toContain("running");
});

test("clicking the grown band flips a cell and shows what changes", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot animate elements");
  const band = page.locator(".automaton");
  await expect(band).toHaveAttribute("data-band", "done", { timeout: GROWN_WITHIN });
  const box = await page.locator(".automaton-stage").boundingBox();
  if (!box) throw new Error("The band has no box");
  // A dispatched click: a real one is also the page's first interaction and starts the wave hero,
  // whose start-up blocks the main thread of CI's software-rendered Firefox and WebKit for
  // seconds, longer than the flip is shown, so no screenshot would come in time.
  await page.locator(".automaton-stage").dispatchEvent("click", {
    clientX: box.x + box.width * 0.4,
    clientY: box.y + box.height * 0.4,
  });
  await expect
    .poll(async () => (await measure(page, 0.4, 1)).orange, { intervals: [100], timeout: 3000 })
    .toBeGreaterThan(0.05);
  // The change fades out again.
  await expect.poll(async () => (await measure(page, 0.4, 1)).orange, { timeout: 6000 }).toBe(0);
});

test("the explanation states the rule as its table", async ({ page }) => {
  await page.goto("/");
  const table = page.locator(".rule-table");
  await expect(table.locator("tr").first().locator("code")).toHaveText([
    "111",
    "110",
    "101",
    "100",
    "011",
    "010",
    "001",
    "000",
  ]);
  await expect(table.locator("tr").last().locator("code")).toHaveText([
    "0",
    "0",
    "0",
    "1",
    "1",
    "1",
    "1",
    "0",
  ]);
  await page.getByRole("link", { name: /^Rule 30/ }).click();
  await expect(
    page.getByRole("heading", { name: "Rule 30: the band at the top" }),
  ).toBeInViewport();
});
