// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { WaveField } from "./wave.ts";

const SIZE = 41;
const STEPS = 400;

function field(damping: number): WaveField {
  const wave = new WaveField(SIZE, SIZE, { courant: 0.5, damping, absorbingCells: 0 });
  wave.disturb(20, 20, 1, 2);
  return wave;
}

describe("WaveField", () => {
  it("refuses a Courant number the scheme cannot run stably", () => {
    expect(
      () => new WaveField(SIZE, SIZE, { courant: 0.75, damping: 0, absorbingCells: 0 }),
    ).toThrow(RangeError);
  });

  it("conserves the discrete energy without damping", () => {
    const wave = field(0);
    const start = wave.energy();
    for (let n = 0; n < STEPS; n++) wave.step();
    expect(Math.abs(wave.energy() - start) / start).toBeLessThan(1e-4);
  });

  it("loses energy at every step with damping", () => {
    const wave = field(0.02);
    let last = wave.energy();
    for (let n = 0; n < STEPS; n++) {
      wave.step();
      const energy = wave.energy();
      expect(energy).toBeLessThan(last);
      last = energy;
    }
  });

  it("keeps a centred bump mirror-symmetric, bit for bit", () => {
    const wave = field(0.01);
    for (let n = 0; n < STEPS; n++) wave.step();
    for (let j = 0; j < SIZE; j++) {
      for (let i = 0; i < SIZE; i++) {
        expect(wave.values[j * SIZE + i]).toBe(wave.values[j * SIZE + (SIZE - 1 - i)]);
      }
    }
  });

  it("lets waves leave through the absorbing layer instead of reflecting", () => {
    const open = new WaveField(SIZE, SIZE, { courant: 0.5, damping: 0, absorbingCells: 8 });
    open.disturb(20, 20, 1, 2);
    const start = open.energy();
    for (let n = 0; n < STEPS; n++) open.step();
    expect(open.energy() / start).toBeLessThan(0.05);
  });

  it("spreads at the speed it was given", () => {
    const size = 161;
    const centre = 80;
    const wave = new WaveField(size, size, { courant: 0.5, damping: 0, absorbingCells: 0 });
    wave.disturb(centre, centre, 1, 2);
    for (let n = 0; n < 80; n++) wave.step();
    const row = Array.from(wave.values.slice(centre * size, (centre + 1) * size));
    const front = row.findIndex((u) => Math.abs(u) > 1e-3);
    // 80 steps at C = 0.5 move the front 40 cells, plus the bump's own width.
    expect(centre - front).toBeGreaterThanOrEqual(40);
    expect(centre - front).toBeLessThanOrEqual(48);
  });
});
