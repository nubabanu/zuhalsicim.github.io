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
  });

  it("sends anything else to the 404 page", () => {
    expect(resolve("/projects/not-a-project/")).toEqual({ page: "notFound" });
    expect(resolve("/wp-admin")).toEqual({ page: "notFound" });
  });
});
