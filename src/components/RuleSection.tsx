// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { RULE, ruleTable, type Cell } from "../automaton/rule.ts";
import { RULE_SECTION } from "../data/rule-30.ts";
import type { Lang } from "../data/types.ts";
import { SITE_REPO } from "./Layout.tsx";

/** Stephen Wolfram's announcement of the Rule 30 prize problems, the first of which is still open. */
const OPEN_QUESTION = "https://writings.stephenwolfram.com/2019/10/announcing-the-rule-30-prizes/";

function Cells({ cells }: { cells: readonly Cell[] }) {
  return (
    <span className="rule-cells" aria-hidden="true">
      {cells.map((cell, at) => (
        <span key={at} className={cell === 1 ? "rule-cell is-on" : "rule-cell"} />
      ))}
    </span>
  );
}

/** What the band at the top is: the rule as a table, why it is here, how it is drawn. */
export function RuleSection({ lang }: { lang: Lang }) {
  const t = RULE_SECTION[lang];
  const table = ruleTable(RULE);
  return (
    <section id="rule-30" aria-labelledby="rule-30-title">
      <h2 id="rule-30-title">{t.title}</h2>
      <p>{t.what}</p>
      <p>{t.how}</p>
      <table className="rule-table">
        <caption>{t.tableCaption}</caption>
        <tbody>
          <tr>
            <th scope="row">{t.now}</th>
            {table.map(({ pattern, cells }) => (
              <td key={pattern}>
                <Cells cells={cells} />
                <code>{pattern}</code>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">{t.next}</th>
            {table.map(({ pattern, next }) => (
              <td key={pattern}>
                <Cells cells={[next]} />
                <code>{next}</code>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p>
        {t.whyBefore} <a href={OPEN_QUESTION}>{t.openQuestion}</a>
        {t.whyAfter}
      </p>
      <p className="needs-js needs-motion">{t.flip}</p>
      <p className="note">
        {t.built} <a href={`${SITE_REPO}/tree/main/src/automaton`}>{t.code}</a>
      </p>
    </section>
  );
}
