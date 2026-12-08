// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "@playwright/test";

test("without JavaScript the whole page is readable and nothing is hidden", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible();
  const cards = page.locator(".card");
  await expect(cards).toHaveCount(13);
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards.last()).toBeVisible();
  await expect(page.locator(".hero-poster")).toBeVisible();
  await expect(page.locator(".automaton-poster")).toBeVisible();
  await expect(page.locator(".automaton canvas")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Jump to/ })).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeHidden();
  await expect(page.locator(".segmented")).toBeHidden();
});

test("without JavaScript the figures show their proven values", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "3.2 points" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "0 of 252" }).first()).toBeAttached();
});

test("without JavaScript the live table shows its numbers and claims no check", async ({
  page,
}) => {
  await page.goto("/projects/sql-under-compression/");
  await expect(page.locator(".live").getByRole("link", { name: "614 / 1,034" })).toBeAttached();
  await expect(page.locator(".live-status")).toBeHidden();
});

test("without JavaScript a project page is complete", async ({ page }) => {
  await page.goto("/projects/differentiable-optics/");
  await expect(page.getByRole("heading", { name: "Reproduce it" })).toBeVisible();
  await expect(page.locator("pre.commands")).toContainText("python -m scripts.run_design");
});
