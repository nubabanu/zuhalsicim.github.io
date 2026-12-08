// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { doiUrl, projectList } from "../data/projects.ts";
import { Head } from "../head.tsx";
import { ProjectPage } from "./ProjectPage.tsx";

function jsonLdOf(head: string): Record<string, unknown> {
  const json = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(head)?.[1];
  if (json === undefined) throw new Error("the head has no JSON-LD");
  return JSON.parse(json) as Record<string, unknown>;
}

describe("archive DOIs", () => {
  it("are written bare, so the page builds the doi.org link itself", () => {
    const dois = projectList.flatMap((project) => (project.doi === undefined ? [] : [project.doi]));
    expect(dois.length).toBeGreaterThan(0);
    for (const doi of dois) expect(doi).toMatch(/^10\.\d{4,9}\/[^\s/]+$/);
  });

  it.each(projectList)(
    "$slug: listed with the proof and named in the JSON-LD, if it has one",
    ({ slug, doi }) => {
      const page = renderToStaticMarkup(<ProjectPage slug={slug} lang="en" />);
      const sources = /<ul class="sources">(.*?)<\/ul>/s.exec(page)?.[1];
      if (sources === undefined) throw new Error("the page has no proof list");
      const ld = jsonLdOf(
        renderToStaticMarkup(<Head route={{ page: "project", slug, lang: "en" }} />),
      );
      if (doi === undefined) {
        expect(sources).not.toContain("doi.org");
        expect(ld).not.toHaveProperty("identifier");
        return;
      }
      expect(sources).toContain(`<a href="${doiUrl(doi)}">DOI ${doi}</a>`);
      expect(ld).toHaveProperty("identifier", doiUrl(doi));
    },
  );
});
