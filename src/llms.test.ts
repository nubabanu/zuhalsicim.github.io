// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { SITE_URL } from "./config.ts";
import { DEMOS } from "./data/pending.ts";
import { HANDLES, USERNAMES } from "./data/profile.ts";
import { RESULTS } from "./data/results.ts";
import { sourceOf } from "./lib/claim.ts";
import { llmsTxt } from "./llms.ts";
import { ROUTES, pathOf } from "./routes.ts";

describe("llms.txt", () => {
  const text = llmsTxt();

  it("opens with the name and a one-paragraph summary", () => {
    expect(text).toMatch(/^# Zuhal Karadavut\n\n> \S[^\n]+\n\n/);
  });

  it("says in the summary whose usernames these are", () => {
    const summary = text.split("\n")[2];
    expect(summary).toContain("Born Zuhal Sicim");
    for (const username of USERNAMES) expect(summary).toContain(username);
    for (const handle of HANDLES) expect(summary).toContain(handle);
  });

  it("links every page of the site", () => {
    for (const route of ROUTES.filter((r) => r.page !== "notFound")) {
      expect(text).toContain(`(${SITE_URL}${pathOf(route)})`);
    }
  });

  it("gives every result all of its proof", () => {
    for (const result of RESULTS) {
      for (const id of result.proof) {
        expect(text).toContain(`(${sourceOf(result.sources, id).url})`);
      }
    }
  });

  it("lists a demo only when it is live", () => {
    for (const demo of DEMOS) {
      expect(text.includes(`/spaces/${demo.space})`)).toBe(demo.live);
    }
  });

  it("has no figure markup left, and every item under a heading starts with a link", () => {
    expect(text).not.toMatch(/[{}]/);
    const headed = text.split(/^## .+$/m).slice(1);
    expect(headed.length).toBeGreaterThan(0);
    for (const lines of headed) {
      for (const line of lines.split("\n").filter((entry) => entry !== "")) {
        expect(line).toMatch(/^- \[[^\]]+\]\([^)\s]+\)/);
      }
    }
  });
});
