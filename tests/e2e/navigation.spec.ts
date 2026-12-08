// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "./api.ts";

test("the language switch goes to German, Turkish, and back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { name: "Projekte" })).toBeVisible();
  await page.getByRole("link", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { name: "Projeler" })).toBeVisible();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("hreflang links point all three ways", async ({ page }) => {
  for (const path of ["/", "/de/", "/tr/"]) {
    await page.goto(path);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
      "href",
      "https://zuhalsicimkaradavut.com/",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveAttribute(
      "href",
      "https://zuhalsicimkaradavut.com/de/",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="tr"]')).toHaveAttribute(
      "href",
      "https://zuhalsicimkaradavut.com/tr/",
    );
  }
});

test("German and Turkish project and note pages switch cleanly in all three languages", async ({
  page,
}) => {
  await page.goto("/de/projects/cooling-surrogate/");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { name: "Antwort", level: 2 })).toBeVisible();
  await page.getByRole("link", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/projects\/cooling-surrogate\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { name: "Yanıt", level: 2 })).toBeVisible();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/projects\/cooling-surrogate\/$/);
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/projects\/cooling-surrogate\/$/);

  await page.goto("/de/notes/silent-numerical-bugs/");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(
    page.getByRole("heading", { name: "Den stillen Fehler finden", level: 2 }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/notes\/silent-numerical-bugs\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("heading", { name: "Sessiz hatayı bul", level: 2 })).toBeVisible();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/notes\/silent-numerical-bugs\/$/);
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/notes\/silent-numerical-bugs\/$/);
});

test("a project page answers its question with proof and how to reproduce it", async ({ page }) => {
  await page.goto("/projects/cooling-surrogate/");
  for (const name of [
    "Answer",
    "Case analysis",
    "Numerical results",
    "Proof",
    "Reproduce it",
    "Limits",
  ]) {
    await expect(page.getByRole("heading", { name, level: 2 })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "CI run 46297974432" })).toHaveAttribute(
    "href",
    "https://github.com/zuhalsicim/cooling-surrogate/actions/runs/46297974432",
  );
  await page.getByRole("link", { name: /Next/ }).click();
  await expect(page).toHaveURL(/\/projects\/differentiable-optics\/$/);
});

test("the chosen theme survives a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
});

test("the sidebar menu opens, navigates to a section, and closes cleanly", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open navigation menu" });
  await expect(trigger).toBeVisible();
  await trigger.click();

  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Projects" })).toBeVisible();

  await drawer.getByRole("link", { name: "Open source" }).click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/#open-source$/);

  await trigger.click();
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "Close navigation menu" }).click();
  await expect(drawer).toBeHidden();
});

test("the sidebar menu highlights Projects on a project page and jumps back home", async ({
  page,
}) => {
  await page.goto("/projects/cooling-surrogate/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Projects" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await drawer.getByRole("link", { name: "Production work" }).click();
  await expect(page).toHaveURL(/\/#work$/);
});
