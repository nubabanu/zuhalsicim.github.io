// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { COUNT_UP_MS } from "../config.ts";
import { prefersReducedMotion } from "./motion.ts";
import { countUpFrame, isCountable } from "./numbers.ts";
import { isInViewport, observeVisibility } from "./visibility.ts";

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/**
 * Figures below the fold count up from zero the first time they scroll into view. The count runs
 * in data-shown, which CSS draws over the figure; the figure's own text never changes, so copying,
 * printing, searching and screen readers always get the proven value. Figures already on screen,
 * figures that wrap onto two lines, and visitors who prefer reduced motion get no count.
 */
export function enhanceFigures(): void {
  if (prefersReducedMotion()) return;
  const docLang = document.documentElement.lang;
  const lang = docLang === "de" || docLang === "tr" ? docLang : "en";
  // Every layout read comes before the first write, so the browser lays out the page once.
  const counted = [...document.querySelectorAll<HTMLElement>(".fig")].filter(
    (figure) =>
      isCountable(figure.textContent) &&
      !isInViewport(figure) &&
      figure.getClientRects().length === 1,
  );
  for (const figure of counted) {
    const frame = countUpFrame(figure.textContent, lang);
    figure.dataset.shown = frame(0);
    const stop = observeVisibility(figure, (visible) => {
      if (!visible) return;
      stop();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / COUNT_UP_MS);
        if (progress < 1) {
          figure.dataset.shown = frame(easeOutCubic(progress));
          requestAnimationFrame(tick);
        } else {
          delete figure.dataset.shown;
        }
      };
      requestAnimationFrame(tick);
    });
  }
}
