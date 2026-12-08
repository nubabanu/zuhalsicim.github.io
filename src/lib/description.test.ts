// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { clipDescription } from "./description.ts";

describe("clipDescription", () => {
  it("keeps a text that fits", () => {
    expect(clipDescription("Short and complete.")).toBe("Short and complete.");
  });

  it("cuts a long text after a whole word and marks the cut", () => {
    const long = `${"word ".repeat(40)}end`;
    const clipped = clipDescription(long);
    expect(clipped.length).toBeLessThanOrEqual(160);
    expect(clipped).toMatch(/word…$/);
  });

  it("drops a trailing comma before the ellipsis", () => {
    expect(clipDescription("alpha, beta gamma", 10)).toBe("alpha…");
  });
});
