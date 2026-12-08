// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "./api.ts";

/** The site's layout-shift budget; Lighthouse checks the same number. */
const MAX_LAYOUT_SHIFT = 0.05;

test("the hero waits for the visitor, runs, and pauses off screen", async ({ page }) => {
  // Under the automaton band and the intro the hero starts below the fold. A window tall enough to
  // show its top edge shows it without scrolling, which would itself count as the first interaction.
  // The height is measured, so a longer intro (or a narrower phone) cannot hide the hero again.
  const { width } = page.viewportSize() ?? { width: 1280 };
  await page.goto("/");
  const hero = page.locator(".hero");
  const top = (await hero.boundingBox())?.y ?? 0;
  await page.setViewportSize({ width, height: Math.ceil(top) + 200 });
  await page.goto("/");
  await page.waitForTimeout(500);
  await expect(hero).toHaveAttribute("data-sim", "poster");
  await page.keyboard.press("Shift");
  await expect(hero).toHaveAttribute("data-sim", "running");
  await page.locator("#education").scrollIntoViewIfNeeded();
  await expect(hero).toHaveAttribute("data-sim", "paused");
  await page.locator("#name").scrollIntoViewIfNeeded();
  await expect(hero).toHaveAttribute("data-sim", "running");
});

test("with reduced motion there is no simulation, only the poster", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-poster")).toBeVisible();
  await expect(page.locator(".hero canvas")).toHaveCount(0);
  await expect(page.locator(".hero")).toHaveAttribute("data-sim", "poster");
});

test("with reduced motion nothing moves: no animation, no transform transition", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const moving = await page.evaluate(() =>
    [...document.querySelectorAll("*")]
      .filter((element) => {
        const style = getComputedStyle(element);
        const durations = style.transitionDuration.split(", ");
        const transitions = style.transitionProperty
          .split(", ")
          .some(
            (property, at) =>
              /^(all|transform|translate|scale|rotate)$/.test(property) &&
              Number.parseFloat(durations[at % durations.length] ?? "0") > 0,
          );
        return transitions || style.animationName !== "none";
      })
      .map((element) => `${element.tagName.toLowerCase()}.${element.getAttribute("class") ?? ""}`),
  );
  expect(moving).toEqual([]);
});

test("scrolling through the whole page stays within the layout-shift budget", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "layout-shift entries exist in Chromium only");
  await page.addInitScript(() => {
    const shifts: number[] = [];
    Object.assign(window, { layoutShifts: shifts });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) shifts.push(entry.value);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/");
  for (let step = 0; step < 14; step++) {
    await page.evaluate(() => {
      window.scrollBy(0, 800);
    });
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(1200);
  const total = await page.evaluate(() =>
    (window as unknown as { layoutShifts: number[] }).layoutShifts.reduce((a, b) => a + b, 0),
  );
  expect(total).toBeLessThan(MAX_LAYOUT_SHIFT);
});

test("no page scrolls sideways", async ({ page }) => {
  for (const path of ["/", "/de/", "/projects/gpu-fleet-scheduling/"]) {
    await page.goto(path);
    const tooWide = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      return [...document.querySelectorAll("body *")]
        .filter((element) => element.getBoundingClientRect().right > width + 0.5)
        .map(
          (element) => `${element.tagName.toLowerCase()}.${element.getAttribute("class") ?? ""}`,
        );
    });
    expect(tooWide, path).toEqual([]);
  }
});

test("printed, the home page fits on one A4 page", async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== "chromium" || isMobile, "page.pdf exists in desktop Chromium only");
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "A4", preferCSSPageSize: true });
  const pages = pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? [];
  expect(pages).toHaveLength(1);
});
