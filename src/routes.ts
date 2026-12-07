// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { PROJECT_SLUGS, type Lang, type ProjectSlug } from "./data/types.ts";

export const ALIAS_SLUGS = ["zuhalsicim", "zuhalkaradavut", "zuhalsicimkaradavut"] as const;
export type AliasSlug = (typeof ALIAS_SLUGS)[number];

const NOTE_SLUGS = [
  "silent-numerical-bugs",
  "reward-hacking-negative-result",
  "ghg-precision-audit",
] as const;
export type NoteSlug = (typeof NOTE_SLUGS)[number];

export type Route =
  | { readonly page: "home"; readonly lang: Lang }
  | { readonly page: "project"; readonly slug: ProjectSlug }
  | { readonly page: "note"; readonly slug: NoteSlug }
  | { readonly page: "alias"; readonly slug: AliasSlug }
  | { readonly page: "notFound" };

export const ROUTES: readonly Route[] = [
  { page: "home", lang: "en" },
  { page: "home", lang: "de" },
  ...PROJECT_SLUGS.map((slug) => ({ page: "project" as const, slug })),
  ...NOTE_SLUGS.map((slug) => ({ page: "note" as const, slug })),
  ...ALIAS_SLUGS.map((slug) => ({ page: "alias" as const, slug })),
  { page: "notFound" },
];

export function pathOf(route: Route): string {
  switch (route.page) {
    case "home":
      return route.lang === "en" ? "/" : "/de/";
    case "project":
      return `/projects/${route.slug}/`;
    case "note":
      return `/notes/${route.slug}/`;
    case "alias":
      return `/${route.slug}/`;
    case "notFound":
      return "/404.html";
  }
}

export function langOf(route: Route): Lang {
  return route.page === "home" ? route.lang : "en";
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
