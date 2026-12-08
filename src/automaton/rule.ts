// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

/**
 * Elementary cellular automata in Stephen Wolfram's numbering. A cell and its two neighbours form
 * a three-bit pattern n = 4·left + 2·centre + right, and bit n of the rule number is the cell's
 * next value. Rule 30 is 00011110 in binary: 111, 110 and 101 give 0, 100, 011, 010 and 001 give 1,
 * 000 gives 0.
 */
export const RULE = 30;

export type Cell = 0 | 1;

export interface TableEntry {
  /** Left, centre and right cell, written as in Wolfram's pictures: "110". */
  readonly pattern: string;
  readonly cells: readonly [Cell, Cell, Cell];
  /** The centre cell's next value. */
  readonly next: Cell;
}

const bit = (value: number, at: number): Cell => ((value >> at) & 1) as Cell;

/** The eight neighbourhoods from 111 down to 000, as Wolfram draws them, and what each gives. */
export function ruleTable(rule: number): readonly TableEntry[] {
  return [7, 6, 5, 4, 3, 2, 1, 0].map((n) => ({
    pattern: n.toString(2).padStart(3, "0"),
    cells: [bit(n, 2), bit(n, 1), bit(n, 0)],
    next: bit(rule, n),
  }));
}

/** One generation: every cell at once, from the row before. Cells beyond the ends count as 0. */
export function nextRow(rule: number, row: Uint8Array): Uint8Array {
  const next = new Uint8Array(row.length);
  for (let at = 0; at < row.length; at++) {
    const pattern = ((row[at - 1] ?? 0) << 2) | ((row[at] ?? 0) << 1) | (row[at + 1] ?? 0);
    next[at] = (rule >> pattern) & 1;
  }
  return next;
}

/**
 * The automaton grown from one live cell for `generations` steps. A cell sees only its neighbours,
 * so nothing travels faster than one cell per generation; the rows are wide enough that every
 * cell within `margin` of the first one is exact for every generation, also after `flip` changes
 * a cell inside that band. Rows are centred: the first cell is at index `(width - 1) / 2`.
 */
export function grow(rule: number, generations: number, margin: number): Uint8Array[] {
  // Cells beyond the ends stay 0 only if 000 gives 0, which holds for every even rule.
  if (rule % 2 !== 0 || rule < 0 || rule > 255) {
    throw new RangeError(`Rule ${String(rule)} is not an even rule from 0 to 255`);
  }
  const width = 2 * (generations + margin) + 1;
  const first = new Uint8Array(width);
  first[(width - 1) / 2] = 1;
  const rows: Uint8Array[] = [first];
  for (let t = 1; t < generations; t++) rows.push(nextRow(rule, rows[t - 1] ?? first));
  return rows;
}

/**
 * Which cells change from generation `generation` on if cell `cell` of that generation is flipped:
 * one mask per generation, 1 where the flipped run differs from `rows`. The change cannot reach
 * past `margin` cells beyond the band in the time left, so every cell inside the band is exact.
 */
export function flip(
  rule: number,
  rows: readonly Uint8Array[],
  generation: number,
  cell: number,
): Uint8Array[] {
  const start = rows[generation];
  if (!start || cell < 0 || cell >= start.length) throw new RangeError("No such cell");
  let flipped: Uint8Array = Uint8Array.from(start);
  flipped[cell] = 1 - (flipped[cell] ?? 0);
  const changed: Uint8Array[] = [];
  for (let t = generation; t < rows.length; t++) {
    if (t > generation) flipped = nextRow(rule, flipped);
    const original = rows[t] ?? flipped;
    changed.push(flipped.map((value, at) => value ^ (original[at] ?? 0)));
  }
  return changed;
}
