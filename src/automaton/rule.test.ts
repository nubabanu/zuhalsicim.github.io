// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { RULE, flip, grow, nextRow, ruleTable } from "./rule.ts";

/** Rows as text, "#" for a lit cell, cut to the cells within `half` of the first one. */
function picture(rows: readonly Uint8Array[], half: number): string[] {
  return rows.map((row) => {
    const centre = (row.length - 1) / 2;
    return Array.from(row.subarray(centre - half, centre + half + 1), (cell) =>
      cell === 1 ? "#" : ".",
    ).join("");
  });
}

function centreOf(row: Uint8Array | undefined): number {
  if (!row) throw new Error("No such generation");
  return row[(row.length - 1) / 2] ?? -1;
}

/**
 * OEIS A051023, the centre column of Rule 30 from one cell, terms 0 to 99
 * (https://oeis.org/A051023/b051023.txt, read 30 November 2026).
 */
const CENTRE_COLUMN =
  "1101110011000101100100111010111001110101011000011001010110101011111100001111000101011100000100101100";

/**
 * OEIS A070952, the number of lit cells in generation n, terms 0 to 39
 * (https://oeis.org/A070952/b070952.txt, read 30 November 2026).
 */
const LIT_CELLS = [
  1, 3, 3, 6, 4, 9, 5, 12, 7, 12, 11, 14, 12, 19, 13, 22, 15, 19, 20, 24, 21, 23, 23, 28, 26, 27,
  26, 33, 30, 34, 31, 39, 26, 39, 29, 46, 32, 44, 38, 45,
];

describe("the rule", () => {
  it("is 00011110: 100, 011, 010 and 001 give a lit cell, the rest a dark one", () => {
    const table = ruleTable(RULE);
    expect(table.map((entry) => entry.pattern)).toEqual([
      "111",
      "110",
      "101",
      "100",
      "011",
      "010",
      "001",
      "000",
    ]);
    expect(table.map((entry) => entry.next).join("")).toBe("00011110");
    expect(Number.parseInt(table.map((entry) => entry.next).join(""), 2)).toBe(30);
  });

  it("is left XOR (centre OR right), the one-line form on the site", () => {
    for (const { cells, next } of ruleTable(RULE)) {
      const [left, centre, right] = cells;
      expect(next).toBe(left ^ (centre | right));
    }
  });

  it("applies the table to every cell of a row", () => {
    for (const { cells, next } of ruleTable(RULE)) {
      expect(nextRow(RULE, Uint8Array.from(cells))[1]).toBe(next);
    }
  });
});

describe("Rule 30 grown from one cell", () => {
  const rows = grow(RULE, 100, 0);

  it("draws the first eight generations as in Wolfram's pictures", () => {
    expect(picture(rows.slice(0, 8), 7)).toEqual([
      ".......#.......",
      "......###......",
      ".....##..#.....",
      "....##.####....",
      "...##..#...#...",
      "..##.####.###..",
      ".##..#....#..#.",
      "##.####..######",
    ]);
  });

  it("has the centre column of OEIS A051023", () => {
    expect(rows.map(centreOf).join("")).toBe(CENTRE_COLUMN);
  });

  it("has the lit-cell counts of OEIS A070952", () => {
    const counts = rows.slice(0, LIT_CELLS.length).map((row) => row.reduce((a, b) => a + b, 0));
    expect(counts).toEqual(LIT_CELLS);
  });

  it("never lights a cell more than one step per generation away from the first", () => {
    rows.forEach((row, t) => {
      const centre = (row.length - 1) / 2;
      row.forEach((cell, at) => {
        if (cell === 1) expect(Math.abs(at - centre)).toBeLessThanOrEqual(t);
      });
    });
  });

  it("is the mirror image of Rule 86, which swaps left and right", () => {
    const mirror = grow(86, 100, 0);
    rows.forEach((row, t) => {
      expect([...(mirror[t] ?? [])].reverse()).toEqual([...row]);
    });
  });

  it("refuses an odd rule, whose empty cells would light up beyond the rows", () => {
    expect(() => grow(31, 10, 0)).toThrow(RangeError);
  });
});

describe("a flipped cell", () => {
  const generations = 120;
  const margin = 30;
  const rows = grow(RULE, generations, margin);
  const centre = ((rows[0]?.length ?? 0) - 1) / 2;
  const start = 20;
  const cell = centre + 5;
  const changed = flip(RULE, rows, start, cell);

  it("changes the cell itself first", () => {
    expect([...(changed[0] ?? [])].flatMap((value, at) => (value ? [at] : []))).toEqual([cell]);
  });

  it("changes the right-hand side exactly one cell further every generation", () => {
    changed.forEach((mask, k) => {
      const lit = [...mask].flatMap((value, at) => (value ? [at] : []));
      expect(Math.max(...lit)).toBe(cell + k);
    });
  });

  it("spreads to the left, but never faster than one cell per generation", () => {
    const leftEdges = changed.map((mask) => mask.indexOf(1));
    leftEdges.forEach((edge, k) => {
      expect(edge).toBeGreaterThanOrEqual(cell - k);
    });
    expect(leftEdges.at(-1)).toBeGreaterThan(cell - (changed.length - 1));
  });

  it("is exact inside the band: the same as on rows twice as wide", () => {
    const wide = grow(RULE, generations, 4 * margin);
    const wideCentre = ((wide[0]?.length ?? 0) - 1) / 2;
    const reference = flip(RULE, wide, start, wideCentre + 5);
    changed.forEach((mask, k) => {
      const band = mask.subarray(centre - margin, centre + margin + 1);
      const truth = reference[k]?.subarray(wideCentre - margin, wideCentre + margin + 1);
      expect([...band]).toEqual([...(truth ?? [])]);
    });
  });
});
