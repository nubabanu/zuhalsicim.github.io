// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./App.tsx";
import { UPDATED } from "./components/Layout.tsx";
import { SITE_URL } from "./config.ts";
import { Head } from "./head.tsx";
import { ROUTES, langOf, pathOf } from "./routes.ts";
import { REFERRER_POLICY, contentSecurityPolicy } from "./security.ts";

export { llmsTxt } from "./llms.ts";

export interface Page {
  readonly path: string;
  readonly lang: string;
  readonly head: string;
  readonly body: string;
}

/** Every route as HTML: the body is hydrated in the browser, the head stays static. */
export function renderPages(): Page[] {
  return ROUTES.map((route) => ({
    path: pathOf(route),
    lang: langOf(route),
    head: renderToStaticMarkup(<Head route={route} />),
    body: renderToString(
      <StrictMode>
        <App route={route} />
      </StrictMode>,
    ),
  }));
}

/** `inlineScriptHash` is the CSP source for src/theme-boot.js, for example "sha256-…". */
export function securityTags(inlineScriptHash: string): string {
  return renderToStaticMarkup(
    <>
      <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy(inlineScriptHash)} />
      <meta name="referrer" content={REFERRER_POLICY} />
    </>,
  );
}

export function sitemap(): string {
  const urls = ROUTES.filter((route) => route.page !== "notFound" && route.page !== "alias").map(
    (route) => {
      let alternates: string;
      if (route.page === "home") {
        alternates = [
          `<xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}/"/>`,
          `<xhtml:link rel="alternate" hreflang="de" href="${SITE_URL}/de/"/>`,
          `<xhtml:link rel="alternate" hreflang="tr" href="${SITE_URL}/tr/"/>`,
        ].join("");
      } else if (route.page === "project") {
        alternates = [
          `<xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}/projects/${route.slug}/"/>`,
          `<xhtml:link rel="alternate" hreflang="de" href="${SITE_URL}/de/projects/${route.slug}/"/>`,
          `<xhtml:link rel="alternate" hreflang="tr" href="${SITE_URL}/tr/projects/${route.slug}/"/>`,
        ].join("");
      } else {
        alternates = [
          `<xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}/notes/${route.slug}/"/>`,
          `<xhtml:link rel="alternate" hreflang="de" href="${SITE_URL}/de/notes/${route.slug}/"/>`,
          `<xhtml:link rel="alternate" hreflang="tr" href="${SITE_URL}/tr/notes/${route.slug}/"/>`,
        ].join("");
      }
      return `<url><loc>${SITE_URL}${pathOf(route)}</loc><lastmod>${UPDATED}</lastmod>${alternates}</url>`;
    },
  );
  const staticExplorables = [
    "/llms.txt",
    "/tunnel-taught/",
    "/float32/",
    "/sql-null/",
    "/five-judge-bugs/",
    "/blog/aerotransformer-precision-audit/",
    "/blog/esm2-precision-audit/",
  ].map((path) => `<url><loc>${SITE_URL}${path}</loc><lastmod>${UPDATED}</lastmod></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    ...staticExplorables,
    "</urlset>",
    "",
  ].join("\n");
}
