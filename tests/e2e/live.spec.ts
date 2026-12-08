// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Page } from "@playwright/test";
import { ANSWER, API_URL, answer, expect, test } from "./api.ts";

const status = (page: Page) => page.locator(".live-status");

test("the live check says plainly that the API serves the page's numbers", async ({ page }) => {
  await page.goto("/projects/sql-under-compression/");
  await expect(status(page)).toHaveText("The results API serves the same numbers as this page.");
});

test("a count that differs is named, and the table keeps the proven number", async ({ page }) => {
  const changed = {
    ...ANSWER,
    precisions: ANSWER.precisions.map((row) =>
      row.precision === "q4_k_m" ? { ...row, correct: 615 } : row,
    ),
  };
  await page.route(API_URL, (route) => route.fulfill(answer(changed)));
  await page.goto("/projects/sql-under-compression/");
  await expect(status(page)).toHaveText("The results API serves other numbers for q4_k_m.");
  await expect(page.locator(".live").getByRole("link", { name: "614 / 1,034" })).toBeVisible();
});

test("without an answer the page says so and keeps its numbers", async ({ page }) => {
  await page.route(API_URL, (route) => route.abort());
  await page.goto("/projects/sql-under-compression/");
  await expect(status(page)).toHaveText(
    "No usable answer from the results API; these are the committed numbers.",
  );
  await expect(page.locator(".live").getByRole("link", { name: "647 / 1,034" })).toBeVisible();
});
