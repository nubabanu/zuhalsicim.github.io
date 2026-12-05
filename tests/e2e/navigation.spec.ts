// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "./api.ts";

test("the language switch goes to German and back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { name: "Ergebnisse zum Nachprüfen" })).toBeVisible();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("hreflang links point both ways", async ({ page }) => {
  for (const path of ["/", "/de/"]) {
    await page.goto(path);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://zuhalsicimkaradavut.com/",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveAttribute(
      "href",
      "https://zuhalsicimkaradavut.com/de/",
    );
  }
});

test("a project page answers its question with proof and how to reproduce it", async ({ page }) => {
  await page.goto("/projects/cooling-surrogate/");
  for (const name of ["Answer", "How it was measured", "Proof", "Reproduce it", "Limits"]) {
    await expect(page.getByRole("heading", { name, level: 2 })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "CI run 46297974432" })).toHaveAttribute(
    "href",
    "https://github.com/zuhalsicim/cooling-surrogate/actions/runs/46297974432",
  );
  await page.getByRole("link", { name: /Next/ }).click();
  await expect(page).toHaveURL(/\/projects\/mixed-precision-stencils\/$/);
});

test("the chosen theme survives a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
});
