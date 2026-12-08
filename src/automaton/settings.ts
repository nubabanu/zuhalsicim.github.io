// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

/**
 * Shared by the code that draws the band, the build-time poster and src/styles/automaton.css;
 * src/automaton/settings.test.ts checks that the stylesheet and the poster agree with these.
 */
export const AUTOMATON = {
  /** From one cell to the next, in CSS pixels. Whole device pixels at the usual pixel ratios. */
  pitch: 4,
  /** Where the first cell sits, as a fraction of the band's width. */
  apex: 0.22,
  /** Lit cells are white at this opacity over the band's gradient. */
  cellAlpha: 0.34,
  /** The newest generations are brighter and fade to cellAlpha over this many generations. */
  glow: 12,
  /** Growth speed, and limits on how long it takes: moving content must stop within 5 s (WCAG 2.2.2). */
  generationsPerSecond: 90,
  minSeconds: 2,
  maxSeconds: 4,
  /** A flipped cell's consequences sweep to the right edge this fast, stay, then fade. */
  flip: { generationsPerSecond: 260, holdSeconds: 1.4, fadeSeconds: 0.9 },
  /** The cells a flip changed, drawn over the pattern. */
  flipColour: [255, 180, 76] as const,
  /** The tallest band the stylesheet allows, in CSS pixels (17rem); the poster covers it. */
  maxHeight: 272,
  /** The widest screen the poster covers, in CSS pixels; wider bands end in plain gradient. */
  posterWidth: 2560,
} as const;

/** Where every cell goes on a band of a given size, in device pixels. */
export interface Layout {
  readonly width: number;
  readonly height: number;
  /** Distance from one cell to the next, and the gap between neighbours. */
  readonly pitch: number;
  readonly gap: number;
  /** Left edge of generation 0. */
  readonly apexX: number;
  /** Top edge of the row the first cell is in. */
  readonly centreY: number;
  /** Generations that fit between the first cell and the right edge. */
  readonly generations: number;
  /** Rows above and below the first cell's row that reach the band's edges. */
  readonly margin: number;
}

/** `width` and `height` in CSS pixels; `ratio` is the device pixel ratio the canvas uses. */
export function layout(width: number, height: number, ratio: number): Layout {
  const pitch = Math.max(2, Math.round(AUTOMATON.pitch * ratio));
  const deviceWidth = Math.round(width * ratio);
  const deviceHeight = Math.round(height * ratio);
  const apexX = Math.round(width * AUTOMATON.apex * ratio);
  const centreY = Math.round(deviceHeight / 2 - pitch / 2);
  return {
    width: deviceWidth,
    height: deviceHeight,
    pitch,
    gap: Math.max(1, Math.round(ratio)),
    apexX,
    centreY,
    generations: Math.max(1, Math.ceil((deviceWidth - apexX) / pitch)),
    margin: Math.ceil(centreY / pitch) + 1,
  };
}

/** How long the growth takes for this many generations, in seconds. */
export function growthSeconds(generations: number): number {
  const seconds = generations / AUTOMATON.generationsPerSecond;
  return Math.min(AUTOMATON.maxSeconds, Math.max(AUTOMATON.minSeconds, seconds));
}
