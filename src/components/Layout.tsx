// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import type { ReactNode } from "react";
import { PERSON } from "../data/profile.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS, formatDate } from "../i18n.ts";
import { Island } from "./Island.tsx";

/** The date the content was last checked against its sources. */
export const UPDATED = "2026-12-05";

export const SITE_REPO = "https://github.com/zuhalsicim/zuhalsicim.github.io";

interface Props {
  readonly lang: Lang;
  /** Where the language link goes: the same page in the other language, or its nearest equivalent. */
  readonly otherLanguage: { readonly href: string; readonly lang: Lang };
  readonly children: ReactNode;
}

export function Layout({ lang, otherLanguage, children }: Props) {
  const t = STRINGS[lang];
  const home = lang === "de" ? "/de/" : "/";
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header className="topbar">
        <Island name="sidebar" lang={lang} />
        <a className="wordmark" href={home}>
          {PERSON.name}
        </a>
        <nav className="tools" aria-label={t.language}>
          <a href={otherLanguage.href} hrefLang={otherLanguage.lang} lang={otherLanguage.lang}>
            {otherLanguage.lang === "de" ? "Deutsch" : "English"}
          </a>
        </nav>
        <Island name="theme" lang={lang} />
        <Island name="palette" lang={lang} />
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className="footer">
        <p>
          {PERSON.name}, Marburg. <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
        </p>
        <p className="footer-handles">
          {t.handlesLabel}: <a href="/zuhalsicim/">zuhalsicim</a> ·{" "}
          <a href="/zuhalkaradavut/">zuhalkaradavut</a> ·{" "}
          <a href="/zuhalsicimkaradavut/">zuhalsicimkaradavut</a>
        </p>
        <p>
          {t.updated} {formatDate(UPDATED, lang)}. <a href={SITE_REPO}>{t.siteSource}</a>
        </p>
      </footer>
    </>
  );
}
