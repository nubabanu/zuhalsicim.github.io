// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "./api.ts";

const PAGES = [
  "/",
  "/de/",
  "/tr/",
  "/projects/tunnel-taught/",
  "/de/projects/tunnel-taught/",
  "/tr/projects/tunnel-taught/",
  "/projects/spec-decode-under-load/",
  "/projects/sql-under-compression/",
  "/projects/release-gate/",
  "/projects/how-many-questions/",
  "/projects/table-aware-chunking/",
  "/projects/tenant-guard/",
  "/projects/int4-gemv-cuda/",
  "/projects/gpu-fleet-scheduling/",
  "/projects/cooling-surrogate/",
  "/de/projects/cooling-surrogate/",
  "/tr/projects/cooling-surrogate/",
  "/projects/mixed-precision-stencils/",
  "/projects/differentiable-optics/",
  "/projects/cancel-before-synthesis/",
  "/de/notes/silent-numerical-bugs/",
  "/de/notes/reward-hacking-negative-result/",
  "/de/notes/ghg-precision-audit/",
  "/tr/notes/silent-numerical-bugs/",
  "/tr/notes/reward-hacking-negative-result/",
  "/tr/notes/ghg-precision-audit/",
];

for (const path of PAGES) {
  test(`${path} loads without errors or policy violations`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      // Headless Chromium renders WebGL in software and reads frames back to composite them; its
      // driver reports that as a performance note. It does not come from the page.
      if (message.text().includes("GL Driver Message")) return;
      if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://zuhalsicimkaradavut.com${path}`,
    );
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });
}

test("alias handle pages load cleanly and canonicalize to the home page", async ({ page }) => {
  for (const slug of ["zuhalsicim", "zuhalkaradavut", "zuhalsicimkaradavut"]) {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    const response = await page.goto(`/${slug}/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://zuhalsicimkaradavut.com/",
    );
    expect(problems).toEqual([]);
  }
});

test("an unknown address answers 404 with the bilingual not-found page", async ({ page }) => {
  const response = await page.goto("/no/such/page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist.");
  await page.getByRole("link", { name: "Zur deutschen Startseite" }).click();
  await expect(page).toHaveURL(/\/de\/$/);
});

test("every figure links to a pinned proof", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("a.fig")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
  expect(hrefs.length).toBeGreaterThan(20);
  for (const href of hrefs) {
    expect(href).toMatch(
      /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:(?:blob|tree|commit)\/[0-9a-f]{40}|actions\/runs\/\d+|pull\/\d+)/,
    );
  }
});

test("figures count up as an overlay and finish, while their text stays exact", async ({
  page,
}) => {
  await page.goto("/");
  const figures = page.locator("a.fig");
  const before = await figures.allTextContents();
  await expect(page.locator("a.fig[data-shown]").first()).toBeAttached();
  const count = await figures.count();
  for (let at = 0; at < count; at++) await figures.nth(at).scrollIntoViewIfNeeded();
  await expect(page.locator("a.fig[data-shown]")).toHaveCount(0);
  expect(await figures.allTextContents()).toEqual(before);
});
