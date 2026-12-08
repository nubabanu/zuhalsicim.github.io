// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { sqlSources } from "./projects/sql-under-compression.ts";
import type { Source } from "./types.ts";

/** One precision of sql-under-compression, paired with f16 question by question. */
export interface PrecisionCounts {
  readonly precision: string;
  readonly correct: number;
  /** Questions f16 answers right and this precision wrong. Zero for f16 itself. */
  readonly lost: number;
  /** Questions this precision answers right and f16 wrong. */
  readonly gained: number;
}

/** What the live check compares: the question count and the counts of every precision. */
export interface Summary {
  readonly questions: number;
  readonly precisions: readonly PrecisionCounts[];
}

interface PrintedPrecision extends PrecisionCounts {
  /** The result file that proves the row; the table links its count to it. */
  readonly source: Source;
}

interface PrintedSummary extends Summary {
  readonly precisions: readonly PrintedPrecision[];
}

/**
 * The counts the home page prints for sql-under-compression: correct answers in the live table,
 * lost and gained in the chart above it. claims.test.ts checks them against the chart and the
 * claims; the live check compares the API's answer with exactly these.
 */
export const SQL_PRINTED: PrintedSummary = {
  questions: 1034,
  precisions: [
    { precision: "f16", correct: 647, lost: 0, gained: 0, source: sqlSources.f16Full },
    { precision: "q8_0", correct: 646, lost: 6, gained: 5, source: sqlSources.q8Full },
    { precision: "q5_k_m", correct: 653, lost: 14, gained: 20, source: sqlSources.q5Full },
    { precision: "q4_k_m", correct: 614, lost: 59, gained: 26, source: sqlSources.q4Full },
  ],
};
