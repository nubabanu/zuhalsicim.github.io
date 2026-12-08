// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import answer from "../../tests/fixtures/results-api-summary.json";
import { RESULTS_API } from "../config.ts";
import { LiveResults } from "./LiveResults.tsx";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("LiveResults", () => {
  it("says plainly that the API agrees, and links every count to its file", async () => {
    const fetch = vi.fn(() => Promise.resolve(Response.json(answer)));
    vi.stubGlobal("fetch", fetch);
    render(<LiveResults lang="en" />);
    expect(screen.getByRole("status").textContent).toBe(
      "Checking these numbers against the results API.",
    );
    expect(
      await screen.findByText("The results API serves the same numbers as this page."),
    ).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith(RESULTS_API.summaryUrl, expect.anything());
    expect(screen.getByRole("link", { name: "614 / 1,034" }).getAttribute("href")).toMatch(
      /\/blob\/[0-9a-f]{40}\/results-full-dev\/q4_k_m\.json$/,
    );
  });

  it("keeps the committed numbers and says so when the API is down, in German too", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    render(<LiveResults lang="de" />);
    expect(
      await screen.findByText(
        "Keine verwertbare Antwort der Ergebnis-API; das sind die eingecheckten Zahlen.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "647 / 1.034" })).toBeTruthy();
  });
});
