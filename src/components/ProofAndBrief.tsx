// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { EXECUTIVE_BRIEF, PROOF_STRIP, cvFor } from "../data/profile.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";

export function ProofStrip({ lang, baseHref = "" }: { lang: Lang; baseHref?: string }) {
  const t = STRINGS[lang];
  return (
    <nav className="proof-nav" aria-label={t.proofStripLabel}>
      <ul className="proof-strip">
        {PROOF_STRIP.map((item) => (
          <li key={item.href}>
            <a className={item.merged ? "pill pill-merged" : "pill"} href={item.href}>
              {item.label[lang]}
            </a>
          </li>
        ))}
        <li>
          <a className="pill" href={`${baseHref}#demos`}>
            {t.demosShort}
          </a>
        </li>
        <li>
          <a className="pill pill-accent" href={cvFor(lang)}>
            {t.cvPdf}
          </a>
        </li>
      </ul>
    </nav>
  );
}

export function ExecutiveBrief({ lang, baseHref = "" }: { lang: Lang; baseHref?: string }) {
  const t = STRINGS[lang];
  return (
    <section id="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">{t.summary}</h2>
      <p className="section-lede">{t.summaryLede}</p>
      <ul className="brief-grid">
        {EXECUTIVE_BRIEF.map((card) => (
          <li key={card.id} className="brief-card">
            <h3>{card.heading[lang]}</h3>
            <p>{card.body[lang]}</p>
            <p className="card-links">
              <a href={`${baseHref}${card.href}`}>{card.linkLabel[lang]}</a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
