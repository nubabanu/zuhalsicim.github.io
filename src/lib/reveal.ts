// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { prefersReducedMotion } from "./motion.ts";
import { isInViewport, observeVisibility } from "./visibility.ts";

/** Starts revealing a little before the element is on screen, so the motion ends where it is read. */
const REVEAL_MARGIN = "0px 0px -8% 0px";

/**
 * Fallback for browsers without scroll-driven animations (CSS animation-timeline: view()).
 * Elements below the fold are hidden once, here, and shown when they scroll in. Without
 * JavaScript, or with reduced motion, nothing is ever hidden.
 */
export function enhanceReveals(): void {
  if (CSS.supports("animation-timeline: view()") || prefersReducedMotion()) return;
  // Every layout read comes before the first write, so the browser lays out the page once.
  const below = [...document.querySelectorAll(".reveal")].filter(
    (element) => !isInViewport(element),
  );
  for (const element of below) {
    element.classList.add("is-pending");
    const stop = observeVisibility(
      element,
      (visible) => {
        if (!visible) return;
        element.classList.remove("is-pending");
        stop();
      },
      REVEAL_MARGIN,
    );
  }
}
