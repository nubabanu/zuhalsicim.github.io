// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

/** Shared by the live hero and the build-time poster, so the poster is a frame of the same system. */
export const GRID_WIDTH = 160;
export const HERO_WAVE = { courant: 0.5, damping: 0.006, absorbingCells: 14 } as const;
export const DROP = { amplitude: 0.9, radius: 2.4 } as const;
