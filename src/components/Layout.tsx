// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { Fragment, type ReactNode } from "react";
import { PERSON } from "../data/profile.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS, formatDate } from "../i18n.ts";
import { Island } from "./Island.tsx";

/** The date the content was last checked against its sources. */
export const UPDATED = "2026-12-08";

export const SITE_REPO = "https://github.com/zuhalsicim/zuhalsicim.github.io";

const LANG_ORDER: readonly Lang[] = ["en", "de", "tr"];
const LANG_NAME: Readonly<Record<Lang, string>> = {
  en: "English",
  de: "Deutsch",
  tr: "Türkçe",
};

interface Props {
  readonly lang: Lang;
  /** Where each language link goes: the same page in that language, or its nearest equivalent. */
  readonly languages: Readonly<Record<Lang, string>>;
  readonly children: ReactNode;
}

export function Layout({ lang, languages, children }: Props) {
  const t = STRINGS[lang];
  const home = lang === "en" ? "/" : `/${lang}/`;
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
          {LANG_ORDER.map((code, index) => (
            <Fragment key={code}>
              {index > 0 && (
                <span className="lang-sep" aria-hidden="true">
                  ·
                </span>
              )}
              {code === lang ? (
                <span className="lang-current" aria-current="page" lang={code}>
                  {LANG_NAME[code]}
                </span>
              ) : (
                <a href={languages[code]} hrefLang={code} lang={code}>
                  {LANG_NAME[code]}
                </a>
              )}
            </Fragment>
          ))}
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
