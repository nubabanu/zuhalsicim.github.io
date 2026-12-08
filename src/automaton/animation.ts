// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { AUTOMATON, growthSeconds, type Layout } from "./settings.ts";

/**
 * A sweep moves the right edge of what a layer shows, column by column, from `from` to `to` (CSS
 * pixels from the band's left edge) in `steps` steps.
 */
export interface Sweep {
  readonly from: number;
  readonly to: number;
  readonly steps: number;
  readonly seconds: number;
}

/** The right edge of the first `columns` generations, in CSS pixels. */
function edge(geometry: Layout, ratio: number, columns: number): number {
  return (geometry.apexX + columns * geometry.pitch) / ratio;
}

/** The growth: from the first cell to past the last generation, so the glow leaves the band too. */
export function growthSweep(geometry: Layout, ratio: number): Sweep {
  const { generations } = geometry;
  const steps = generations - 1 + AUTOMATON.glow;
  return {
    from: edge(geometry, ratio, 1),
    to: edge(geometry, ratio, generations + AUTOMATON.glow),
    steps,
    seconds: (steps * growthSeconds(generations)) / generations,
  };
}

/** What a flipped cell in `generation` changes, sweeping from that column to the last one. */
export function flipSweep(geometry: Layout, ratio: number, generation: number): Sweep {
  const steps = geometry.generations - 1 - generation;
  return {
    from: edge(geometry, ratio, generation + 1),
    to: edge(geometry, ratio, geometry.generations),
    steps,
    seconds: steps / AUTOMATON.flip.generationsPerSecond,
  };
}

/**
 * A window is an element `width` pixels wide that clips its content. Moving the window by x and
 * its content by -x moves the clip's right edge to `right` and leaves the content where it is;
 * both are transforms, which the browser's compositor animates without repainting anything.
 */
export function windowAt(width: number, right: number): { outer: string; inner: string } {
  return {
    outer: `translateX(${String(right - width)}px)`,
    inner: `translateX(${String(width - right)}px)`,
  };
}

/**
 * Paints a square for every 1 in `rows` (row k is generation `first + k`) onto `context`, which
 * covers the band. Each cell becomes one pixel of a small image that is scaled up to the cell pitch
 * without smoothing; clearing a gap after every column and row leaves separate squares. That is
 * one image and a few hundred thin clears instead of a rectangle per cell.
 */
export function paintCells(
  context: CanvasRenderingContext2D,
  geometry: Layout,
  rows: readonly Uint8Array[],
  first: number,
  colour: readonly [number, number, number],
): void {
  const { pitch, gap, apexX, centreY, generations, margin } = geometry;
  const columns = Math.min(rows.length, generations - first);
  const height = 2 * margin + 1;
  if (columns <= 0) return;
  const small = document.createElement("canvas");
  small.width = columns;
  small.height = height;
  const pixels = small.getContext("2d");
  if (!pixels) throw new Error("No 2D context");
  const image = pixels.createImageData(columns, height);
  rows.slice(0, columns).forEach((row, column) => {
    const centre = (row.length - 1) / 2;
    for (let r = -margin; r <= margin; r++) {
      if (row[centre + r] !== 1) continue;
      const at = ((r + margin) * columns + column) * 4;
      image.data.set([...colour, 255], at);
    }
  });
  pixels.putImageData(image, 0, 0);
  const left = apexX + first * pitch;
  const top = centreY - margin * pitch;
  context.imageSmoothingEnabled = false;
  context.drawImage(small, left, top, columns * pitch, height * pitch);
  for (let column = 1; column <= columns; column++) {
    context.clearRect(left + column * pitch - gap, top, gap, height * pitch);
  }
  for (let row = 1; row <= height; row++) {
    context.clearRect(left, top + row * pitch - gap, columns * pitch, gap);
  }
}
