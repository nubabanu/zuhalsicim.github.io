// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { projectList } from "../data/projects.ts";
import { Chart } from "./Chart.tsx";

describe("Chart", () => {
  it.each(projectList)("$slug: every point is a link to its proof", ({ chart, sources }) => {
    render(<Chart spec={chart} lang="en" sources={sources} />);
    const group = screen.getByRole("group", { name: new RegExp(chart.title.en) });
    const links = within(group).getAllByRole("link");
    expect(links).toHaveLength(chart.data.length);
    const urls = new Set(Object.values(sources).map((source) => source.url));
    for (const link of links) expect(urls.has(link.getAttribute("href") ?? "")).toBe(true);
  });

  it("puts name, German-formatted value and proof in each link, in that order", () => {
    const project = projectList.find((p) => p.slug === "table-aware-chunking");
    if (!project) throw new Error("table-aware-chunking is missing");
    render(<Chart spec={project.chart} lang="de" sources={project.sources} />);
    const link = screen.getAllByRole("link")[1];
    expect(link?.textContent).toBe("vs. fest, 128 Tokens+11,7results/comparisons.json");
  });
});
