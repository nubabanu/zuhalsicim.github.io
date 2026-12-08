// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import answer from "../../tests/fixtures/results-api-summary.json";
import { SQL_PRINTED } from "../data/live.ts";
import { checkLive, disagreements, parseSummary } from "./results-api.ts";

const URL = "https://api.test/v1/sql-under-compression/summary";

type Row = (typeof answer.precisions)[number];

/** The API's real answer of 29 November 2026 with one field of one row replaced or removed. */
function withRow(precision: string, change: (row: Row) => Record<string, unknown>): unknown {
  return {
    ...answer,
    precisions: answer.precisions.map((row) => (row.precision === precision ? change(row) : row)),
  };
}

function without<T extends object>(object: T, key: keyof T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(object).filter(([name]) => name !== key));
}

function answering(body: unknown, status = 200): typeof fetch {
  return () => Promise.resolve(Response.json(body, { status }));
}

/** A server that never answers; only the abort signal ends the wait. */
const silent: typeof fetch = (_input, init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => {
      reject(new DOMException("timed out", "TimeoutError"));
    });
  });

describe("parseSummary", () => {
  it("reads the API's real answer", () => {
    expect(parseSummary(answer)).toEqual({
      questions: 1034,
      precisions: [
        { precision: "f16", correct: 647, lost: 0, gained: 0 },
        { precision: "q8_0", correct: 646, lost: 6, gained: 5 },
        { precision: "q5_k_m", correct: 653, lost: 14, gained: 20 },
        { precision: "q4_k_m", correct: 614, lost: 59, gained: 26 },
      ],
    });
  });

  it.each(["questions", "baseline", "precisions"] as const)(
    "refuses an answer without %s",
    (key) => {
      expect(parseSummary(without(answer, key))).toBeUndefined();
    },
  );

  it.each(["precision", "correct", "accuracy_percent", "lost", "gained", "sign_test_p"] as const)(
    "refuses a row without %s",
    (key) => {
      expect(parseSummary(withRow("q4_k_m", (row) => without(row, key)))).toBeUndefined();
    },
  );

  it.each([
    ["a count as a string", withRow("q4_k_m", (row) => ({ ...row, correct: "614" }))],
    ["a fractional count", withRow("q4_k_m", (row) => ({ ...row, lost: 59.5 }))],
    ["a negative count", withRow("q4_k_m", (row) => ({ ...row, gained: -1 }))],
    ["more correct than questions", withRow("f16", (row) => ({ ...row, correct: 1035 }))],
    ["a p-value above 1", withRow("q8_0", (row) => ({ ...row, sign_test_p: 1.5 }))],
    ["an accuracy as a string", withRow("q8_0", (row) => ({ ...row, accuracy_percent: "62.5" }))],
    ["the question count as a string", { ...answer, questions: "1034" }],
    ["no questions", { ...answer, questions: 0 }],
    ["precisions as an object", { ...answer, precisions: { f16: answer.precisions[0] } }],
    ["a baseline that is not a row", { ...answer, baseline: "bf16" }],
    ["a precision twice", { ...answer, precisions: [...answer.precisions, answer.precisions[3]] }],
    ["an array", [answer]],
    ["null", null],
  ])("refuses %s", (_name, body) => {
    expect(parseSummary(body)).toBeUndefined();
  });

  it("ignores fields it does not know", () => {
    expect(parseSummary({ ...answer, generated_at: "2026-11-29" })).toEqual(parseSummary(answer));
  });
});

describe("disagreements", () => {
  const printed = SQL_PRINTED;
  const served = parseSummary(answer);
  if (!served) throw new Error("the fixture must parse");

  it("finds none when the API serves the printed numbers", () => {
    expect(disagreements(printed, served)).toEqual([]);
  });

  it("names the precision whose count differs", () => {
    const changed = served.precisions.map((row) =>
      row.precision === "q5_k_m" ? { ...row, gained: 21 } : row,
    );
    expect(disagreements(printed, { ...served, precisions: changed })).toEqual(["q5_k_m"]);
  });

  it("names a printed precision the API leaves out, and ignores one it adds", () => {
    const precisions = [
      ...served.precisions.filter((row) => row.precision !== "q8_0"),
      { precision: "q3_k_m", correct: 500, lost: 200, gained: 53 },
    ];
    expect(disagreements(printed, { ...served, precisions })).toEqual(["q8_0"]);
  });

  it("names every row when the question count differs", () => {
    expect(disagreements(printed, { ...served, questions: 1000 })).toEqual([
      "f16",
      "q8_0",
      "q5_k_m",
      "q4_k_m",
    ]);
  });
});

describe("checkLive", () => {
  it("reports the same numbers when the API agrees with the page", async () => {
    await expect(checkLive(answering(answer), URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "same",
    });
  });

  it("names the precisions where the API differs", async () => {
    const changed = withRow("q4_k_m", (row) => ({ ...row, correct: 615 }));
    await expect(checkLive(answering(changed), URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "differs",
      precisions: ["q4_k_m"],
    });
  });

  it("keeps the page's numbers on an answer with a missing field", async () => {
    const missing = withRow("f16", (row) => without(row, "correct"));
    await expect(checkLive(answering(missing), URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "fallback",
    });
  });

  it("keeps the page's numbers on an answer with a wrong type", async () => {
    const wrong = { ...answer, questions: "1034" };
    await expect(checkLive(answering(wrong), URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "fallback",
    });
  });

  it("keeps the page's numbers on an HTTP error", async () => {
    await expect(checkLive(answering(answer, 503), URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "fallback",
    });
  });

  it("keeps the page's numbers on a body that is not JSON", async () => {
    const html: typeof fetch = () => Promise.resolve(new Response("<h1>Sleeping</h1>"));
    await expect(checkLive(html, URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "fallback",
    });
  });

  it("keeps the page's numbers on a network error", async () => {
    const offline: typeof fetch = () => Promise.reject(new TypeError("Failed to fetch"));
    await expect(checkLive(offline, URL, 1000, SQL_PRINTED)).resolves.toEqual({
      state: "fallback",
    });
  });

  it("stops waiting after the timeout and keeps the page's numbers", async () => {
    await expect(checkLive(silent, URL, 20, SQL_PRINTED)).resolves.toEqual({ state: "fallback" });
  });
});
