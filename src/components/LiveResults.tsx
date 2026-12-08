// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { useEffect, useState } from "react";
import { RESULTS_API } from "../config.ts";
import { SQL_PRINTED } from "../data/live.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS, type Strings } from "../i18n.ts";
import { localizeNumbers } from "../lib/numbers.ts";
import { checkLive, type LiveCheck } from "../lib/results-api.ts";
import { Figure } from "./Figure.tsx";

function statusText(check: LiveCheck, t: Strings): string {
  switch (check.state) {
    case "checking":
      return t.liveChecking;
    case "same":
      return t.liveSame;
    case "differs":
      return `${t.liveDiffers} ${check.precisions.join(", ")}.`;
    case "fallback":
      return t.liveFallback;
  }
}

/**
 * The correct answers of every precision, each linked to its result file, and a check of these and
 * the chart's counts against the results API. Whatever the API says, the table keeps the proven
 * numbers: an answer that differs is named, not shown. The status line needs JavaScript and has a
 * reserved height, so nothing on the page moves when the answer arrives.
 */
export function LiveResults({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const [check, setCheck] = useState<LiveCheck>({ state: "checking" });

  useEffect(() => {
    let current = true;
    void checkLive(fetch, RESULTS_API.summaryUrl, RESULTS_API.timeoutMs, SQL_PRINTED).then(
      (answer) => {
        if (current) setCheck(answer);
      },
    );
    return () => {
      current = false;
    };
  }, []);

  const total = SQL_PRINTED.questions.toLocaleString("en");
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
          {SQL_PRINTED.precisions.map((row) => (
            <tr key={row.precision}>
              <th scope="row">{row.precision}</th>
              <td>
                <Figure
                  text={localizeNumbers(`${String(row.correct)} / ${total}`, lang)}
                  source={row.source}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="live-status needs-js" role="status">
        {statusText(check, t)}
      </p>
    </section>
  );
}
