// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

/**
 * The damped 2D wave equation u_tt + γ u_t = c² ∇²u on a grid with u = 0 at the edges, stepped
 * with the leapfrog scheme. Grid spacing and time step are 1, so the Courant number C = c·dt/dx is
 * the only speed parameter. An optional absorbing layer along the edges (a "sponge") damps waves
 * before they reach the edge, so the grid behaves like a window onto open water.
 */

// Every index below is in range by construction; the `?? 0` only satisfies noUncheckedIndexedAccess.

/** The leapfrog scheme in 2D is stable for C ≤ 1/√2. */
const MAX_COURANT = Math.SQRT1_2;

/** Velocity lost per step at the very edge of the absorbing layer; it falls off quadratically inwards. */
const SPONGE_MAX_LOSS = 0.3;

export interface WaveSettings {
  readonly courant: number;
  /** γ·dt: the share of velocity lost per step. Zero conserves the discrete energy. */
  readonly damping: number;
  /** Width of the absorbing layer in cells; 0 makes every edge reflect. */
  readonly absorbingCells: number;
}

export class WaveField {
  readonly width: number;
  readonly height: number;
  #now: Float32Array;
  #before: Float32Array;
  readonly #c2: number;
  /** γ·dt per cell: the uniform damping plus the absorbing layer near the edges. */
  readonly #loss: Float32Array;

  constructor(width: number, height: number, { courant, damping, absorbingCells }: WaveSettings) {
    if (courant > MAX_COURANT) {
      throw new RangeError(`Courant number ${String(courant)} is above the 2D limit 1/√2`);
    }
    this.width = width;
    this.height = height;
    this.#now = new Float32Array(width * height);
    this.#before = new Float32Array(width * height);
    this.#c2 = courant * courant;
    this.#loss = new Float32Array(width * height).fill(damping);
    for (let j = 0; j < height; j++) {
      for (let i = 0; i < width; i++) {
        const fromEdge = Math.min(i, j, width - 1 - i, height - 1 - j);
        if (fromEdge < absorbingCells) {
          const depth = 1 - fromEdge / absorbingCells;
          this.#loss[j * width + i] = damping + SPONGE_MAX_LOSS * depth * depth;
        }
      }
    }
  }

  /** The current field, row by row. Read only; it is replaced on every step. */
  get values(): Float32Array {
    return this.#now;
  }

  /**
   * Adds a Gaussian bump at rest: raising both time levels gives it no initial velocity, so it
   * spreads as a ring.
   */
  disturb(x: number, y: number, amplitude: number, radius: number): void {
    const reach = Math.ceil(radius * 3);
    for (
      let j = Math.max(1, Math.ceil(y - reach));
      j <= Math.min(this.height - 2, y + reach);
      j++
    ) {
      for (
        let i = Math.max(1, Math.ceil(x - reach));
        i <= Math.min(this.width - 2, x + reach);
        i++
      ) {
        const bump = amplitude * Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (2 * radius * radius));
        const at = j * this.width + i;
        this.#now[at] = (this.#now[at] ?? 0) + bump;
        this.#before[at] = (this.#before[at] ?? 0) + bump;
      }
    }
  }

  /**
   * One leapfrog step. From (u⁺ − 2u + u⁻) + (γdt/2)(u⁺ − u⁻) = C²·∇²u it follows
   * u⁺ = (2u − (1 − g)u⁻ + C²·∇²u) / (1 + g) with g = γdt/2. The new level overwrites the oldest.
   */
  step(): void {
    const { width, height } = this;
    const now = this.#now;
    const before = this.#before;
    for (let j = 1; j < height - 1; j++) {
      for (let i = 1; i < width - 1; i++) {
        const at = j * width + i;
        const centre = now[at] ?? 0;
        const g = (this.#loss[at] ?? 0) / 2;
        const laplacian =
          (now[at - 1] ?? 0) +
          (now[at + 1] ?? 0) +
          (now[at - width] ?? 0) +
          (now[at + width] ?? 0) -
          4 * centre;
        before[at] = (2 * centre - (1 - g) * (before[at] ?? 0) + this.#c2 * laplacian) / (1 + g);
      }
    }
    this.#before = now;
    this.#now = before;
  }

  /**
   * The discrete energy the undamped leapfrog scheme conserves exactly:
   * ½‖u − u⁻‖² + ½C²·Σ over neighbour pairs of (u_a − u_b)(u⁻_a − u⁻_b).
   */
  energy(): number {
    const { width, height } = this;
    const now = this.#now;
    const before = this.#before;
    let kinetic = 0;
    let potential = 0;
    for (let at = 0; at < width * height; at++) {
      const u = now[at] ?? 0;
      const previous = before[at] ?? 0;
      kinetic += (u - previous) ** 2;
      if ((at + 1) % width !== 0) {
        potential += (u - (now[at + 1] ?? 0)) * (previous - (before[at + 1] ?? 0));
      }
      if (at + width < width * height) {
        potential += (u - (now[at + width] ?? 0)) * (previous - (before[at + width] ?? 0));
      }
    }
    return 0.5 * kinetic + 0.5 * this.#c2 * potential;
  }
}
