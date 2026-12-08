// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { Layout } from "../components/Layout.tsx";

/** One page for all languages, because GitHub Pages serves the same 404.html for every path. */
export function NotFound() {
  return (
    <Layout lang="en" languages={{ en: "/", de: "/de/", tr: "/tr/" }}>
      <section className="not-found" aria-labelledby="not-found-title">
        <p className="kicker">404</p>
        <h1 id="not-found-title">This page does not exist.</h1>
        <p>
          The address may be mistyped, or the page has moved. <a href="/">Go to the home page</a> or{" "}
          <a href="/#projects">see the projects</a>.
        </p>
        <p lang="de">
          Diese Seite gibt es nicht. <a href="/de/">Zur deutschen Startseite</a>.
        </p>
        <p lang="tr">
          Bu sayfa bulunamadı. <a href="/tr/">Türkçe ana sayfaya git</a>.
        </p>
      </section>
    </Layout>
  );
}
