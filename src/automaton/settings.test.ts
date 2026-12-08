// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import css from "../styles/automaton.css?raw";
import { AUTOMATON, growthSeconds, layout } from "./settings.ts";

describe("the band's layout", () => {
  for (const ratio of [1, 1.5, 2]) {
    it(`puts every cell on whole device pixels at a pixel ratio of ${String(ratio)}`, () => {
      const band = layout(1440, 265, ratio);
      expect(band.pitch).toBe(AUTOMATON.pitch * ratio);
      expect(Number.isInteger(band.apexX) && Number.isInteger(band.centreY)).toBe(true);
      expect(band.gap).toBeGreaterThanOrEqual(1);
    });
  }

  it("starts at the apex, centres the first row and fills the band to its edges", () => {
    const band = layout(1440, 265, 2);
    expect(band.apexX).toBe(Math.round(1440 * AUTOMATON.apex * 2));
    expect(band.centreY + band.pitch / 2).toBeCloseTo(band.height / 2, 0);
    expect(band.apexX + band.generations * band.pitch).toBeGreaterThanOrEqual(band.width);
    expect(band.centreY - band.margin * band.pitch).toBeLessThanOrEqual(0);
    expect(band.centreY + (band.margin + 1) * band.pitch).toBeGreaterThanOrEqual(band.height);
  });

  it("grows within the time WCAG allows for motion that starts by itself", () => {
    for (const width of [320, 1440, 2560, 7680]) {
      const { generations } = layout(width, 200, 1);
      const seconds = growthSeconds(generations);
      const rate = generations / seconds;
      expect(seconds + AUTOMATON.glow / rate).toBeLessThan(5);
    }
  });
});

describe("the stylesheet agrees with the layout", () => {
  it("shows the cells at the opacity the poster has", () => {
    expect(css).toContain(`opacity: ${String(AUTOMATON.cellAlpha)};`);
  });

  it("places the first cell and the poster at the same apex", () => {
    const apex = `${String(AUTOMATON.apex * 100)}cqw`;
    expect(css).toContain(`left: round(${apex}, 1px);`);
    expect(css).toContain(`background-position: round(${apex}, 1px) center;`);
  });

  it("draws the first cell one cell high, centred like the painted band's first row", () => {
    const { pitch, gap } = layout(1, 1, 1);
    expect(css).toContain(`top: calc(50% - ${String(pitch / 2)}px);`);
    expect(css).toContain(`width: ${String(pitch - gap)}px;`);
  });

  it("shows the poster at one image pixel per CSS pixel and caps the band at its height", () => {
    const { generations, margin, pitch } = layout(AUTOMATON.posterWidth, AUTOMATON.maxHeight, 1);
    const size = `${String(generations * pitch)}px ${String((2 * margin + 1) * pitch)}px`;
    expect(css).toContain(`background-size: ${size};`);
    expect(css).toContain(`${String(AUTOMATON.maxHeight / 16)}rem);`);
  });
});
