import { useEffect, useState } from "react";
import { RESULTS_API } from "../config.ts";
import { SQL_SUMMARY, type PrecisionSummary } from "../data/live.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";
import { localizeNumbers } from "../lib/numbers.ts";

type LiveCheck =
  | { readonly state: "checking" }
  | { readonly state: "same" }
  | { readonly state: "differs"; readonly rows: readonly PrecisionSummary[] }
  | { readonly state: "fallback" };

function isSummary(value: unknown): value is { precisions: PrecisionSummary[] } {
  if (typeof value !== "object" || value === null || !("precisions" in value)) return false;
  const { precisions } = value;
  return (
    Array.isArray(precisions) &&
    precisions.every(
      (row: unknown) =>
        typeof row === "object" &&
        row !== null &&
        "precision" in row &&
        typeof row.precision === "string" &&
        "correct" in row &&
        Number.isInteger(row.correct) &&
        "total" in row &&
        Number.isInteger(row.total),
    )
  );
}

/**
 * Asks the results API for the benchmark summary and compares it with the committed files. Any
 * failure, a timeout or an answer of the wrong shape means "fallback": the page keeps its numbers.
 */
export async function checkLive(
  fetcher: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<LiveCheck> {
  try {
    const response = await fetcher(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) return { state: "fallback" };
    const body: unknown = await response.json();
    if (!isSummary(body)) return { state: "fallback" };
    const same = SQL_SUMMARY.every((expected) =>
      body.precisions.some(
        (row) =>
          row.precision === expected.precision &&
          row.correct === expected.correct &&
          row.total === expected.total,
      ),
    );
    return same ? { state: "same" } : { state: "differs", rows: body.precisions };
  } catch {
    // Network errors and the timeout both land here; the committed numbers stay on the page.
    return { state: "fallback" };
  }
}

const STATUS_KEY = {
  checking: "liveChecking",
  same: "liveSame",
  differs: "liveDiffers",
  fallback: "liveFallback",
} as const;

/**
 * Rendered only while RESULTS_API.enabled is true. The table has the same rows before and after
 * the answer and the status line has a reserved height, so nothing on the page moves.
 */
export function LiveResults({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const [check, setCheck] = useState<LiveCheck>({ state: "checking" });

  useEffect(() => {
    let current = true;
    void checkLive(
      fetch,
      `${RESULTS_API.origin}/v1/sql-under-compression/summary`,
      RESULTS_API.timeoutMs,
    ).then((answer) => {
      if (current) setCheck(answer);
    });
    return () => {
      current = false;
    };
  }, []);

  const rows = check.state === "differs" ? check.rows : SQL_SUMMARY;
  return (
    <section className="live" aria-labelledby="live-title">
      <h3 id="live-title">{t.liveTitle}</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">{t.precision}</th>
            <th scope="col">{t.correct}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.precision}>
              <th scope="row">{row.precision}</th>
              <td>
                {localizeNumbers(
                  `${String(row.correct)} / ${row.total.toLocaleString("en")}`,
                  lang,
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="live-status" role="status">
        {t[STATUS_KEY[check.state]]}
      </p>
    </section>
  );
}
