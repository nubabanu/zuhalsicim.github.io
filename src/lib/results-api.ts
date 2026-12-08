// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { PrecisionCounts, Summary } from "../data/live.ts";

export type LiveCheck =
  | { readonly state: "checking" }
  | { readonly state: "same" }
  | { readonly state: "differs"; readonly precisions: readonly string[] }
  | { readonly state: "fallback" };

const FALLBACK: LiveCheck = { state: "fallback" };

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= max;
}

function isBetween(value: unknown, low: number, high: number): value is number {
  return typeof value === "number" && value >= low && value <= high;
}

function parsePrecision(row: unknown, questions: number): PrecisionCounts | undefined {
  if (!isObject(row)) return undefined;
  const { precision, correct, lost, gained } = row;
  const valid =
    typeof precision === "string" &&
    precision !== "" &&
    isCount(correct, questions) &&
    isBetween(row.accuracy_percent, 0, 100) &&
    isCount(lost, questions) &&
    isCount(gained, questions) &&
    (row.sign_test_p === null || isBetween(row.sign_test_p, 0, 1));
  return valid ? { precision, correct, lost, gained } : undefined;
}

/**
 * Reads the answer of GET /v1/sql-under-compression/summary. Every documented field must be
 * there, with its type and in its range, the baseline must be one of the rows and no precision may
 * appear twice; otherwise the whole answer is refused. Fields the API adds later are ignored.
 */
export function parseSummary(body: unknown): Summary | undefined {
  if (!isObject(body)) return undefined;
  const { questions, baseline, precisions } = body;
  if (!isCount(questions) || questions === 0) return undefined;
  if (typeof baseline !== "string" || !Array.isArray(precisions)) return undefined;
  const rows = precisions.map((row: unknown) => parsePrecision(row, questions));
  if (!rows.every((row) => row !== undefined)) return undefined;
  const names = new Set(rows.map((row) => row.precision));
  if (names.size !== rows.length || !names.has(baseline)) return undefined;
  return { questions, precisions: rows };
}

/**
 * The printed precisions the API contradicts or leaves out, in page order. A different question
 * count changes every row, because each row is "correct of all questions".
 */
export function disagreements(printed: Summary, served: Summary): string[] {
  return printed.precisions
    .filter((row) => {
      const match = served.precisions.find((other) => other.precision === row.precision);
      return (
        match === undefined ||
        served.questions !== printed.questions ||
        match.correct !== row.correct ||
        match.lost !== row.lost ||
        match.gained !== row.gained
      );
    })
    .map((row) => row.precision);
}

/**
 * Asks the results API and compares its answer with the printed numbers. A network error, an HTTP
 * error, a body that is not JSON or not of the documented shape, and the timeout all give
 * "fallback": the page keeps its numbers and says that it could not check them.
 */
export async function checkLive(
  fetcher: typeof fetch,
  url: string,
  timeoutMs: number,
  printed: Summary,
): Promise<LiveCheck> {
  try {
    const response = await fetcher(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) return FALLBACK;
    const body: unknown = await response.json();
    const served = parseSummary(body);
    if (!served) return FALLBACK;
    const differing = disagreements(printed, served);
    return differing.length === 0 ? { state: "same" } : { state: "differs", precisions: differing };
  } catch {
    // A network error, a body that is not JSON and the timeout all throw.
    return FALLBACK;
  }
}
