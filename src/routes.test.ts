// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { ROUTES, pathOf, resolve } from "./routes.ts";

describe("resolve", () => {
  it("finds every route at its own path", () => {
    for (const route of ROUTES.filter((r) => r.page !== "notFound")) {
      expect(resolve(pathOf(route))).toEqual(route);
    }
  });

  it("accepts a path without its trailing slash", () => {
    expect(resolve("/de")).toEqual({ page: "home", lang: "de" });
    expect(resolve("/projects/tenant-guard")).toEqual({ page: "project", slug: "tenant-guard" });
    expect(resolve("/zuhalkaradavut")).toEqual({ page: "alias", slug: "zuhalkaradavut" });
    expect(resolve("/zuhalsicim")).toEqual({ page: "alias", slug: "zuhalsicim" });
    expect(resolve("/zuhalsicimkaradavut")).toEqual({
      page: "alias",
      slug: "zuhalsicimkaradavut",
    });
  });

  it("sends anything else to the 404 page", () => {
    expect(resolve("/projects/not-a-project/")).toEqual({ page: "notFound" });
    expect(resolve("/wp-admin")).toEqual({ page: "notFound" });
  });
});
