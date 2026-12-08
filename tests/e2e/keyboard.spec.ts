// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "./api.ts";

test.skip(({ isMobile }) => isMobile, "keyboard use is tested on desktop");

test("the first Tab reaches the skip link, which moves focus to the content", async ({
  page,
  browserName,
}) => {
  // Safari moves Tab focus to links only when the user turns that on; WebKit follows it.
  test.skip(browserName === "webkit", "WebKit does not Tab to links by default");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("Ctrl+K opens the palette; typing and Enter go to a project", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", {
    name: "Jump to a section, project, profile or action",
  });
  // The shortcut works once its island has hydrated, a moment after the load event.
  await expect(async () => {
    await page.keyboard.press("ControlOrMeta+k");
    await expect(dialog).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.type("tenant");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/tenant-guard\/$/);
});

test("Escape closes the palette and focus returns to its button", async ({ page }) => {
  await page.goto("/");
  const launcher = page.getByRole("button", { name: /Jump to/ });
  await launcher.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(launcher).toBeFocused();
});

test("the theme switch works with the arrow keys", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "System" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
