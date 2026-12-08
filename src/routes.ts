// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { PROJECT_SLUGS, type Lang, type ProjectSlug } from "./data/types.ts";

export const ALIAS_SLUGS = ["zuhalsicim", "zuhalkaradavut", "zuhalsicimkaradavut"] as const;
export type AliasSlug = (typeof ALIAS_SLUGS)[number];

export const NOTE_SLUGS = [
  "silent-numerical-bugs",
  "reward-hacking-negative-result",
  "ghg-precision-audit",
] as const;
export type NoteSlug = (typeof NOTE_SLUGS)[number];

export type Route =
  | { readonly page: "home"; readonly lang: Lang }
  | { readonly page: "project"; readonly slug: ProjectSlug; readonly lang: Lang }
  | { readonly page: "note"; readonly slug: NoteSlug; readonly lang: Lang }
  | { readonly page: "alias"; readonly slug: AliasSlug }
  | { readonly page: "notFound" };

export const ROUTES: readonly Route[] = [
  { page: "home", lang: "en" },
  { page: "home", lang: "de" },
  { page: "home", lang: "tr" },
  ...PROJECT_SLUGS.map((slug) => ({ page: "project" as const, slug, lang: "en" as const })),
  ...PROJECT_SLUGS.map((slug) => ({ page: "project" as const, slug, lang: "de" as const })),
  ...PROJECT_SLUGS.map((slug) => ({ page: "project" as const, slug, lang: "tr" as const })),
  ...NOTE_SLUGS.map((slug) => ({ page: "note" as const, slug, lang: "en" as const })),
  ...NOTE_SLUGS.map((slug) => ({ page: "note" as const, slug, lang: "de" as const })),
  ...NOTE_SLUGS.map((slug) => ({ page: "note" as const, slug, lang: "tr" as const })),
  ...ALIAS_SLUGS.map((slug) => ({ page: "alias" as const, slug })),
  { page: "notFound" },
];

export function pathOf(route: Route): string {
  switch (route.page) {
    case "home":
      return route.lang === "en" ? "/" : `/${route.lang}/`;
    case "project":
      return route.lang === "en"
        ? `/projects/${route.slug}/`
        : `/${route.lang}/projects/${route.slug}/`;
    case "note":
      return route.lang === "en" ? `/notes/${route.slug}/` : `/${route.lang}/notes/${route.slug}/`;
    case "alias":
      return `/${route.slug}/`;
    case "notFound":
      return "/404.html";
  }
}

export function langOf(route: Route): Lang {
  if (route.page === "home" || route.page === "project" || route.page === "note") {
    return route.lang;
  }
  return "en";
}

/** GitHub Pages serves 404.html for every unknown path, so anything unmatched is the 404 page. */
export function resolve(pathname: string): Route {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return (
    ROUTES.find((route) => route.page !== "notFound" && pathOf(route) === path) ?? {
      page: "notFound",
    }
  );
}
