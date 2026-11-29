import { describe, expect, it } from "vitest";
import { SQL_SUMMARY } from "../data/live.ts";
import { checkLive } from "./LiveResults.tsx";

const URL = "https://api.test/v1/sql-under-compression/summary";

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

describe("checkLive", () => {
  it("reports the same numbers when the API agrees with the committed files", async () => {
    await expect(checkLive(answering({ precisions: SQL_SUMMARY }), URL, 1000)).resolves.toEqual({
      state: "same",
    });
  });

  it("shows the API's numbers when they differ", async () => {
    const changed = SQL_SUMMARY.map((row) => ({ ...row, correct: row.correct + 1 }));
    await expect(checkLive(answering({ precisions: changed }), URL, 1000)).resolves.toEqual({
      state: "differs",
      rows: changed,
    });
  });

  it("keeps the committed numbers on an answer of the wrong shape", async () => {
    const wrong = { precisions: [{ precision: "f16", correct: "647" }] };
    await expect(checkLive(answering(wrong), URL, 1000)).resolves.toEqual({ state: "fallback" });
  });

  it("keeps the committed numbers on an HTTP error", async () => {
    await expect(checkLive(answering({}, 503), URL, 1000)).resolves.toEqual({ state: "fallback" });
  });

  it("stops waiting after the timeout", async () => {
    await expect(checkLive(silent, URL, 20)).resolves.toEqual({ state: "fallback" });
  });
});
