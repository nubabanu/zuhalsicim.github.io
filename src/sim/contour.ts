// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

/**
 * How the wave field becomes contour lines. The shader in hero.ts, the Canvas2D fallback and the
 * build-time poster all use this formula; the shader gets `change` from fwidth().
 */
export const CONTOUR = {
  /** Contour lines per unit of |u|. */
  levels: 5,
  /** Line width in pixels, as a multiple of how much |u|·levels changes per pixel. */
  width: 1.2,
  /** A faint fill under the lines, proportional to |u|. */
  fill: 0.12,
  /** Lines fade in between these values of |u|, so small ripples draw no contours. */
  quiet: 0.03,
  loud: 0.22,
} as const;

/** Field units to shading units: rings far from their source still show a few lines. */
export const GAIN = 4;

function smoothstep(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function contourPosition(u: number): number {
  return Math.min(1, Math.abs(u)) * CONTOUR.levels;
}

/**
 * Opacity at a pixel with shaded field value `u`. `change` is how much contourPosition changes
 * from this pixel to the next, so every line is about the same width in pixels, steep or flat.
 */
export function contourAlpha(u: number, change: number): number {
  const magnitude = Math.min(1, Math.abs(u));
  const band = contourPosition(u) % 1;
  const distance = Math.min(band, 1 - band);
  const onLine = 1 - smoothstep(0, Math.max(change, 1e-4) * CONTOUR.width, distance);
  const strength = smoothstep(CONTOUR.quiet, CONTOUR.loud, magnitude);
  return Math.min(1, onLine * strength + magnitude * CONTOUR.fill);
}
