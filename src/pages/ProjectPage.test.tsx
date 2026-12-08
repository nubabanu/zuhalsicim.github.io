// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { doiUrl, projectList } from "../data/projects.ts";
import { Head } from "../head.tsx";
import { NOTE_SLUGS } from "../routes.ts";
import { NotePage } from "./NotePage.tsx";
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

describe("German project pages", () => {
  it.each(projectList)(
    "$slug: renders German headings, symmetric 3-way language switcher, and German head metadata",
    ({ slug }) => {
      const page = renderToStaticMarkup(<ProjectPage slug={slug} lang="de" />);
      expect(page).toContain(">Antwort<");
      expect(page).toContain(">Fallanalyse<");
      expect(page).toContain(">Numerische Ergebnisse<");
      expect(page).toContain(">Nachweis<");
      expect(page).toContain(">Reproduzieren<");
      expect(page).toContain(">Grenzen<");
      expect(page).toContain(">Technologien<");
      expect(page).toContain(`href="/projects/${slug}/"`);
      expect(page).toContain(`href="/tr/projects/${slug}/"`);
      expect(page).toContain('href="/de/"');
      expect(page).toContain('href="/de/#projects"');

      const head = renderToStaticMarkup(<Head route={{ page: "project", slug, lang: "de" }} />);
      expect(head).toContain(
        `hrefLang="en" href="https://zuhalsicimkaradavut.com/projects/${slug}/"`,
      );
      expect(head).toContain(
        `hrefLang="de" href="https://zuhalsicimkaradavut.com/de/projects/${slug}/"`,
      );
      expect(head).toContain(
        `hrefLang="tr" href="https://zuhalsicimkaradavut.com/tr/projects/${slug}/"`,
      );
      expect(head).toContain('property="og:locale" content="de_DE"');
      expect(jsonLdOf(head)).toHaveProperty("inLanguage", "de");
    },
  );
});

describe("German note pages", () => {
  it.each(NOTE_SLUGS)(
    "%s: renders German navigation, symmetric 3-way language switcher, and German head metadata",
    (slug) => {
      const page = renderToStaticMarkup(<NotePage slug={slug} lang="de" />);
      expect(page).toContain(">Startseite<");
      expect(page).toContain(">Artikel<");
      expect(page).toContain(`href="/notes/${slug}/"`);
      expect(page).toContain(`href="/tr/notes/${slug}/"`);

      const head = renderToStaticMarkup(<Head route={{ page: "note", slug, lang: "de" }} />);
      expect(head).toContain(`hrefLang="en" href="https://zuhalsicimkaradavut.com/notes/${slug}/"`);
      expect(head).toContain(
        `hrefLang="de" href="https://zuhalsicimkaradavut.com/de/notes/${slug}/"`,
      );
      expect(head).toContain(
        `hrefLang="tr" href="https://zuhalsicimkaradavut.com/tr/notes/${slug}/"`,
      );
      expect(head).toContain('property="og:locale" content="de_DE"');
      expect(jsonLdOf(head)).toHaveProperty("inLanguage", "de");
    },
  );
});
