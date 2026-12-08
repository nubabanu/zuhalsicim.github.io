// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { expect, test } from "./api.ts";

declare global {
  interface Window {
    cspViolations?: string[];
  }
}

/** One page of each kind: home, the German home and a project page with the live check. */
const PAGES = ["/", "/de/", "/projects/sql-under-compression/"];

for (const path of PAGES) {
  test(`the Content Security Policy blocks nothing the page needs on ${path}`, async ({ page }) => {
    await page.addInitScript(() => {
      window.cspViolations = [];
      document.addEventListener("securitypolicyviolation", (event) => {
        window.cspViolations?.push(`${event.effectiveDirective} ${event.blockedURI}`);
      });
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => window.cspViolations)).toEqual([]);
  });
}
