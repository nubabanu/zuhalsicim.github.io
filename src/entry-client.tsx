// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { isIslandName, ISLANDS } from "./islands.tsx";
import { enhanceFigures } from "./lib/count-up.ts";
import { enhanceReveals } from "./lib/reveal.ts";
import "./styles/site.css";

function hydrateIslands(): void {
  for (const element of document.querySelectorAll<HTMLElement>("[data-island]")) {
    const name = element.dataset.island ?? "";
    if (!isIslandName(name)) throw new Error(`Unknown island "${name}"`);
    const Component = ISLANDS[name];
    const rawLang = element.dataset.lang;
    const lang = rawLang === "de" || rawLang === "tr" ? rawLang : "en";
    hydrateRoot(
      element,
      <StrictMode>
        <Component lang={lang} />
      </StrictMode>,
    );
  }
}

const root = document.getElementById("root");
// A prerendered page has the page's elements in #root. The dev server sends the template, whose
// #root holds only the <!--app--> placeholder: a node, but no element.
if (root?.firstElementChild) {
  hydrateIslands();
  enhanceFigures();
  enhanceReveals();
} else if (import.meta.env.DEV) {
  // The dev server sends the empty template, so the whole page renders in the browser there.
  void import("./dev.tsx").then(({ renderForDevelopment }) => {
    renderForDevelopment();
  });
}
