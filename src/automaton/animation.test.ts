// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { afterEach, describe, expect, it, vi } from "vitest";
import { flipSweep, growthSweep, paintCells, windowAt } from "./animation.ts";
import { RULE, grow } from "./rule.ts";
import { AUTOMATON, layout } from "./settings.ts";

describe("the growth sweep", () => {
  const ratio = 2;
  const band = layout(1440, 265, ratio);
  const sweep = growthSweep(band, ratio);

  it("starts with the first cell's column and ends past the last generation and its glow", () => {
    expect(sweep.from * ratio).toBe(band.apexX + band.pitch);
    expect(sweep.to * ratio).toBe(band.apexX + (band.generations + AUTOMATON.glow) * band.pitch);
  });

  it("moves one column per step, at the growth speed", () => {
    expect(((sweep.to - sweep.from) * ratio) / band.pitch).toBe(sweep.steps);
    expect(sweep.steps).toBe(band.generations - 1 + AUTOMATON.glow);
    expect(sweep.seconds).toBeLessThan(5);
  });
});

describe("a flip's sweep", () => {
  it("runs from the flipped cell's column to the last generation", () => {
    const band = layout(1440, 265, 1);
    const sweep = flipSweep(band, 1, 40);
    expect(sweep.from).toBe(band.apexX + 41 * band.pitch);
    expect(sweep.to).toBe(band.apexX + band.generations * band.pitch);
    expect(sweep.steps).toBe(band.generations - 41);
  });
});

describe("a window", () => {
  it("moves its edge while its content stays where it is", () => {
    for (const right of [17.5, 300, 1440]) {
      const { outer, inner } = windowAt(1440, right);
      const shift = (transform: string) =>
        Number(/translateX\((-?[\d.]+)px\)/.exec(transform)?.[1]);
      expect(shift(outer) + 1440).toBe(right);
      expect(shift(outer) + shift(inner)).toBe(0);
    }
  });
});

/** A 2D context that records what is drawn; jsdom has no canvas. */
function recordingContext() {
  const images: ImageData[] = [];
  const drawn: number[][] = [];
  const cleared: number[][] = [];
  const context = {
    imageSmoothingEnabled: true,
    createImageData: (width: number, height: number) => {
      const image = { width, height, data: new Uint8ClampedArray(width * height * 4) };
      images.push(image as ImageData);
      return image;
    },
    putImageData: () => undefined,
    drawImage: (_image: unknown, ...box: number[]) => drawn.push(box),
    clearRect: (...box: number[]) => cleared.push(box),
  };
  return { context, images, drawn, cleared };
}

describe("painting the cells", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("makes one pixel per cell and scales it to the pitch, with a gap after each column and row", () => {
    const record = recordingContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      record.context as unknown as CanvasRenderingContext2D,
    );
    const band = layout(400, 120, 1);
    const rows = grow(RULE, band.generations, band.margin);
    const target = record.context as unknown as CanvasRenderingContext2D;
    paintCells(target, band, rows, 0, [255, 255, 255]);

    const height = 2 * band.margin + 1;
    const [image] = record.images;
    expect(image?.width).toBe(band.generations);
    expect(image?.height).toBe(height);
    // Each lit cell of each generation is one opaque pixel.
    rows.forEach((row, generation) => {
      const centre = (row.length - 1) / 2;
      for (let r = -band.margin; r <= band.margin; r++) {
        const alpha = image?.data[((r + band.margin) * band.generations + generation) * 4 + 3];
        expect(alpha).toBe(row[centre + r] === 1 ? 255 : 0);
      }
    });
    expect(record.context.imageSmoothingEnabled).toBe(false);
    expect(record.drawn).toEqual([
      [
        band.apexX,
        band.centreY - band.margin * band.pitch,
        band.generations * band.pitch,
        height * band.pitch,
      ],
    ]);
    expect(record.cleared).toHaveLength(band.generations + height);
    expect(record.cleared.every((box) => box.includes(band.gap))).toBe(true);
  });
});
